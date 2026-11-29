const { Session, ExchangeRequest, Conversation, User } = require('../models');
const { awardSessionCredits } = require('../services/creditService');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const hasScheduleConflict = async ({ userIds, startTime, durationMinutes, excludeSessionId = null }) => {
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);
  const windowStart = new Date(startTime.getTime() - 120 * 60 * 1000);

  const query = {
    $or: [{ teacher: { $in: userIds } }, { learner: { $in: userIds } }],
    status: { $in: ['Scheduled', 'Rescheduled'] },
    scheduledDate: { $gte: windowStart, $lte: endTime },
  };
  if (excludeSessionId) {
    query._id = { $ne: excludeSessionId };
  }

  const candidates = await Session.find(query);
  for (const existing of candidates) {
    const existingStart = existing.scheduledDate.getTime();
    const existingEnd = existingStart + existing.durationMinutes * 60 * 1000;
    if (startTime.getTime() < existingEnd && endTime.getTime() > existingStart) {
      return existing;
    }
  }
  return null;
};

exports.createSession = asyncHandler(async (req, res, next) => {
  const {
    exchangeRequestId,
    teacherId,
    skillTitle,
    scheduledDate,
    durationMinutes = 60,
    mode = 'Online',
    exchangeType = 'Mutual',
    meetingDetails = '',
    notes = '',
  } = req.body;

  const exchange = await ExchangeRequest.findById(exchangeRequestId);
  if (!exchange) {
    return next(new AppError('Exchange request not found.', 404));
  }

  if (!['Accepted', 'Completed'].includes(exchange.status)) {
    return next(new AppError('Sessions can only be scheduled for accepted exchanges.', 400));
  }

  const requesterId = req.user._id.toString();
  const senderId = exchange.sender.toString();
  const receiverId = exchange.receiver.toString();

  if (requesterId !== senderId && requesterId !== receiverId) {
    return next(new AppError('You are not a participant of this exchange.', 403));
  }

  if (teacherId !== senderId && teacherId !== receiverId) {
    return next(new AppError('Teacher must be one of the exchange participants.', 400));
  }

  const learnerId = teacherId === senderId ? receiverId : senderId;

  if (exchangeType === 'Credit') {
    const learnerUser = await User.findById(learnerId);
    if (!learnerUser || learnerUser.skillCredits < 1) {
      return next(new AppError('Learner does not have enough skill credits (minimum 1 required).', 400));
    }
  }

  const startTime = new Date(scheduledDate);
  if (Number.isNaN(startTime.getTime())) {
    return next(new AppError('Invalid scheduled date.', 400));
  }

  const conflict = await hasScheduleConflict({
    userIds: [teacherId, learnerId],
    startTime,
    durationMinutes,
  });

  if (conflict) {
    return next(new AppError('Scheduling conflict detected with an existing booked session.', 409));
  }

  const conversation = await Conversation.findOne({ exchangeRequest: exchange._id });

  const session = await Session.create({
    exchangeRequest: exchange._id,
    conversation: conversation?._id || null,
    teacher: teacherId,
    learner: learnerId,
    scheduledBy: req.user._id,
    skillTitle: skillTitle.trim(),
    exchangeType,
    scheduledDate: startTime,
    durationMinutes,
    mode,
    meetingDetails:
      meetingDetails ||
      (mode === 'Online'
        ? `https://meet.jit.si/skillswap-${exchange._id.toString().slice(-8)}`
        : 'In-person meetup (see notes)'),
    notes,
    status: 'Scheduled',
  });

  const partnerId = requesterId === senderId ? receiverId : senderId;
  await createNotification({
    recipient: partnerId,
    sender: req.user._id,
    type: 'SESSION_BOOKED',
    title: 'New Session Scheduled',
    message: `${req.user.fullName} scheduled a ${durationMinutes}-min session for "${skillTitle}".`,
    link: '/sessions',
    metadata: { sessionId: session._id },
  });

  const populated = await session.populate([
    { path: 'teacher', select: 'fullName username avatar' },
    { path: 'learner', select: 'fullName username avatar' },
  ]);

  return sendResponse(res, 201, 'Session scheduled successfully.', { session: populated });
});

exports.getSessions = asyncHandler(async (req, res) => {
  const { status = '', filter = 'all' } = req.query;
  const userId = req.user._id;
  const query = {
    $or: [{ teacher: userId }, { learner: userId }],
  };

  if (status) {
    query.status = status;
  } else if (filter === 'upcoming') {
    query.status = { $in: ['Scheduled', 'Rescheduled'] };
    query.scheduledDate = { $gte: new Date(Date.now() - 2 * 60 * 60 * 1000) };
  } else if (filter === 'past') {
    query.$or = [
      { teacher: userId, status: { $in: ['Completed', 'Cancelled'] } },
      { learner: userId, status: { $in: ['Completed', 'Cancelled'] } },
      { teacher: userId, scheduledDate: { $lt: new Date() } },
      { learner: userId, scheduledDate: { $lt: new Date() } },
    ];
  }

  const sessions = await Session.find(query)
    .populate('teacher', 'fullName username avatar ratingAverage')
    .populate('learner', 'fullName username avatar ratingAverage')
    .populate('exchangeRequest', 'requestedSkillTitle offeredSkillTitle status')
    .sort({ scheduledDate: filter === 'past' ? -1 : 1 });

  return sendResponse(res, 200, 'Sessions fetched successfully.', { sessions });
});

exports.getSessionById = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id)
    .populate('teacher', 'fullName username avatar ratingAverage')
    .populate('learner', 'fullName username avatar ratingAverage')
    .populate('exchangeRequest');

  if (!session) {
    return next(new AppError('Session not found.', 404));
  }

  const userId = req.user._id.toString();
  if (
    session.teacher._id.toString() !== userId &&
    session.learner._id.toString() !== userId &&
    req.user.role !== 'admin'
  ) {
    return next(new AppError('Not authorized to view this session.', 403));
  }

  return sendResponse(res, 200, 'Session details fetched.', { session });
});

exports.updateSession = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    return next(new AppError('Session not found.', 404));
  }

  const userId = req.user._id.toString();
  if (session.teacher.toString() !== userId && session.learner.toString() !== userId) {
    return next(new AppError('Only session participants can reschedule or update this session.', 403));
  }

  if (['Completed', 'Cancelled'].includes(session.status)) {
    return next(new AppError(`Cannot modify a ${session.status.toLowerCase()} session.`, 400));
  }

  const nextDate = req.body.scheduledDate ? new Date(req.body.scheduledDate) : session.scheduledDate;
  const nextDuration = req.body.durationMinutes || session.durationMinutes;

  if (req.body.scheduledDate || req.body.durationMinutes) {
    const conflict = await hasScheduleConflict({
      userIds: [session.teacher, session.learner],
      startTime: nextDate,
      durationMinutes: nextDuration,
      excludeSessionId: session._id,
    });
    if (conflict) {
      return next(new AppError('Rescheduled time conflicts with another session.', 409));
    }
    session.scheduledDate = nextDate;
    session.durationMinutes = nextDuration;
    session.status = 'Rescheduled';
  }

  if (req.body.mode) session.mode = req.body.mode;
  if (req.body.meetingDetails !== undefined) session.meetingDetails = req.body.meetingDetails;
  if (req.body.notes !== undefined) session.notes = req.body.notes;

  await session.save();

  const partnerId = session.teacher.toString() === userId ? session.learner : session.teacher;
  await createNotification({
    recipient: partnerId,
    sender: req.user._id,
    type: 'SESSION_RESCHEDULED',
    title: 'Session Updated',
    message: `${req.user.fullName} updated details for "${session.skillTitle}".`,
    link: '/sessions',
  });

  const populated = await session.populate([
    { path: 'teacher', select: 'fullName username avatar' },
    { path: 'learner', select: 'fullName username avatar' },
  ]);

  return sendResponse(res, 200, 'Session updated successfully.', { session: populated });
});

exports.cancelSession = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    return next(new AppError('Session not found.', 404));
  }

  const userId = req.user._id.toString();
  if (session.teacher.toString() !== userId && session.learner.toString() !== userId) {
    return next(new AppError('Only session participants can cancel this session.', 403));
  }

  if (['Completed', 'Cancelled'].includes(session.status)) {
    return next(new AppError(`Session is already ${session.status.toLowerCase()}.`, 400));
  }

  session.status = 'Cancelled';
  session.cancelReason = req.body.cancelReason || 'Cancelled by participant';
  await session.save();

  const partnerId = session.teacher.toString() === userId ? session.learner : session.teacher;
  await createNotification({
    recipient: partnerId,
    sender: req.user._id,
    type: 'SESSION_CANCELLED',
    title: 'Session Cancelled',
    message: `${req.user.fullName} cancelled the session "${session.skillTitle}".`,
    link: '/sessions',
  });

  return sendResponse(res, 200, 'Session cancelled.', { session });
});

/**
 * Two-party confirmation workflow:
 * Prevents falsely marking a session completed or farming credits unilaterally.
 * When both teacher and learner confirm, status becomes Completed and credits are awarded once.
 */
exports.completeSession = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    return next(new AppError('Session not found.', 404));
  }

  const userId = req.user._id.toString();
  const isTeacher = session.teacher.toString() === userId;
  const isLearner = session.learner.toString() === userId;

  if (!isTeacher && !isLearner) {
    return next(new AppError('Only session participants can confirm session completion.', 403));
  }

  if (session.status === 'Cancelled') {
    return next(new AppError('Cannot complete a cancelled session.', 400));
  }

  if (session.status === 'Completed') {
    return next(new AppError('Session is already marked as completed.', 400));
  }

  if (isTeacher) {
    session.completionConfirmations.teacherConfirmed = true;
    session.completionConfirmations.teacherConfirmedAt = new Date();
  }
  if (isLearner) {
    session.completionConfirmations.learnerConfirmed = true;
    session.completionConfirmations.learnerConfirmedAt = new Date();
  }

  const bothConfirmed =
    session.completionConfirmations.teacherConfirmed &&
    session.completionConfirmations.learnerConfirmed;

  let creditResult = null;
  if (bothConfirmed) {
    session.status = 'Completed';
    await session.save();

    creditResult = await awardSessionCredits(session);

    await Promise.all([
      User.findByIdAndUpdate(session.teacher, { $inc: { completedSessionsCount: 1 } }),
      User.findByIdAndUpdate(session.learner, { $inc: { completedSessionsCount: 1 } }),
      ExchangeRequest.findByIdAndUpdate(session.exchangeRequest, {
        status: 'Completed',
        completedAt: new Date(),
      }),
    ]);

    await Promise.all([
      createNotification({
        recipient: session.teacher,
        sender: session.learner,
        type: 'CREDIT_EARNED',
        title: 'Session Completed & Credits Earned',
        message: `Both participants confirmed "${session.skillTitle}". You earned +2 skill credits!`,
        link: '/credits',
      }),
      createNotification({
        recipient: session.learner,
        sender: session.teacher,
        type: 'SESSION_COMPLETED',
        title: 'Session Completed — Leave a Review',
        message: `"${session.skillTitle}" is complete! Share a review for your exchange partner.`,
        link: '/reviews',
      }),
    ]);
  } else {
    await session.save();
    const partnerId = isTeacher ? session.learner : session.teacher;
    await createNotification({
      recipient: partnerId,
      sender: req.user._id,
      type: 'SESSION_COMPLETION_REQUESTED',
      title: 'Please Confirm Session Completion',
      message: `${req.user.fullName} marked "${session.skillTitle}" complete. Confirm to finalize & release credits.`,
      link: '/sessions',
    });
  }

  const populated = await session.populate([
    { path: 'teacher', select: 'fullName username avatar skillCredits' },
    { path: 'learner', select: 'fullName username avatar skillCredits' },
  ]);

  return sendResponse(
    res,
    200,
    bothConfirmed
      ? 'Session confirmed by both participants and marked completed.'
      : 'Your completion confirmation was recorded. Waiting for partner confirmation.',
    {
      session: populated,
      bothConfirmed,
      creditResult,
    }
  );
});
