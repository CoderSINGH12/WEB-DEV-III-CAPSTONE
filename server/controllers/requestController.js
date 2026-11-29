const { ExchangeRequest, User, Conversation, Session } = require('../models');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.createRequest = asyncHandler(async (req, res, next) => {
  const {
    receiverId,
    requestedSkillId = null,
    requestedSkillTitle,
    offeredSkillId = null,
    offeredSkillTitle,
    message = '',
  } = req.body;

  if (receiverId === req.user._id.toString()) {
    return next(new AppError('You cannot send an exchange request to yourself.', 400));
  }

  const receiver = await User.findById(receiverId);
  if (!receiver || receiver.status !== 'active' || receiver.role === 'admin') {
    return next(new AppError('Recipient user not found or unavailable.', 404));
  }

  // Prevent duplicate active pending request for the same skill pair
  const existingDuplicate = await ExchangeRequest.findOne({
    sender: req.user._id,
    receiver: receiver._id,
    requestedSkillTitle: new RegExp(`^${requestedSkillTitle.trim()}$`, 'i'),
    offeredSkillTitle: new RegExp(`^${offeredSkillTitle.trim()}$`, 'i'),
    status: 'Pending',
  });

  if (existingDuplicate) {
    return next(
      new AppError('You already have a pending exchange request for these skills with this user.', 409)
    );
  }

  const requestDoc = await ExchangeRequest.create({
    sender: req.user._id,
    receiver: receiver._id,
    requestedSkill: requestedSkillId || null,
    requestedSkillTitle: requestedSkillTitle.trim(),
    offeredSkill: offeredSkillId || null,
    offeredSkillTitle: offeredSkillTitle.trim(),
    message,
    status: 'Pending',
  });

  await createNotification({
    recipient: receiver._id,
    sender: req.user._id,
    type: 'REQUEST_RECEIVED',
    title: 'New Skill Exchange Request',
    message: `${req.user.fullName} wants to learn ${requestedSkillTitle} and offered ${offeredSkillTitle}.`,
    link: '/requests/incoming',
    metadata: { exchangeRequestId: requestDoc._id },
  });

  const populated = await requestDoc.populate([
    { path: 'sender', select: 'fullName username avatar ratingAverage' },
    { path: 'receiver', select: 'fullName username avatar ratingAverage' },
  ]);

  return sendResponse(res, 201, 'Exchange request sent successfully.', { request: populated });
});

exports.getIncomingRequests = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const query = { receiver: req.user._id };
  if (status) query.status = status;

  const requests = await ExchangeRequest.find(query)
    .populate('sender', 'fullName username avatar ratingAverage experienceLevel location skillsToTeach skillsToLearn')
    .populate('receiver', 'fullName username avatar')
    .populate('requestedSkill', 'title categoryName')
    .populate('offeredSkill', 'title categoryName')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Incoming requests fetched.', { requests });
});

exports.getOutgoingRequests = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const query = { sender: req.user._id };
  if (status) query.status = status;

  const requests = await ExchangeRequest.find(query)
    .populate('sender', 'fullName username avatar')
    .populate('receiver', 'fullName username avatar ratingAverage experienceLevel location skillsToTeach skillsToLearn')
    .populate('requestedSkill', 'title categoryName')
    .populate('offeredSkill', 'title categoryName')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Outgoing requests fetched.', { requests });
});

exports.getRequestById = asyncHandler(async (req, res, next) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id)
    .populate('sender', 'fullName username avatar bio ratingAverage skillsToTeach skillsToLearn availability preferredMode')
    .populate('receiver', 'fullName username avatar bio ratingAverage skillsToTeach skillsToLearn availability preferredMode')
    .populate('requestedSkill', 'title categoryName description')
    .populate('offeredSkill', 'title categoryName description');

  if (!requestDoc) {
    return next(new AppError('Exchange request not found.', 404));
  }

  const userId = req.user._id.toString();
  const isParticipant =
    requestDoc.sender._id.toString() === userId ||
    requestDoc.receiver._id.toString() === userId;

  if (!isParticipant && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to view this exchange request.', 403));
  }

  const [conversation, sessions] = await Promise.all([
    Conversation.findOne({ exchangeRequest: requestDoc._id }),
    Session.find({ exchangeRequest: requestDoc._id })
      .populate('teacher', 'fullName username avatar')
      .populate('learner', 'fullName username avatar')
      .sort({ scheduledDate: -1 }),
  ]);

  return sendResponse(res, 200, 'Exchange details fetched.', {
    request: requestDoc,
    conversationId: conversation?._id || null,
    sessions,
  });
});

exports.acceptRequest = asyncHandler(async (req, res, next) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id);
  if (!requestDoc) {
    return next(new AppError('Exchange request not found.', 404));
  }

  if (requestDoc.receiver.toString() !== req.user._id.toString()) {
    return next(new AppError('Only the recipient can accept this request.', 403));
  }

  if (requestDoc.status !== 'Pending') {
    return next(new AppError(`Cannot accept a request with status "${requestDoc.status}".`, 400));
  }

  requestDoc.status = 'Accepted';
  requestDoc.respondedAt = new Date();
  await requestDoc.save();

  // Create or reuse conversation for this exchange
  let conversation = await Conversation.findOne({ exchangeRequest: requestDoc._id });
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [requestDoc.sender, requestDoc.receiver],
      exchangeRequest: requestDoc._id,
      unreadCounts: {
        [requestDoc.sender.toString()]: 0,
        [requestDoc.receiver.toString()]: 0,
      },
    });
  }

  await createNotification({
    recipient: requestDoc.sender,
    sender: req.user._id,
    type: 'REQUEST_ACCEPTED',
    title: 'Exchange Request Accepted',
    message: `${req.user.fullName} accepted your skill exchange request! Start chatting or book a session.`,
    link: `/exchanges/${requestDoc._id}`,
    metadata: { exchangeRequestId: requestDoc._id, conversationId: conversation._id },
  });

  return sendResponse(res, 200, 'Exchange request accepted.', {
    request: requestDoc,
    conversationId: conversation._id,
  });
});

exports.rejectRequest = asyncHandler(async (req, res, next) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id);
  if (!requestDoc) {
    return next(new AppError('Exchange request not found.', 404));
  }

  if (requestDoc.receiver.toString() !== req.user._id.toString()) {
    return next(new AppError('Only the recipient can reject this request.', 403));
  }

  if (requestDoc.status !== 'Pending') {
    return next(new AppError(`Cannot reject a request with status "${requestDoc.status}".`, 400));
  }

  requestDoc.status = 'Rejected';
  requestDoc.respondedAt = new Date();
  await requestDoc.save();

  await createNotification({
    recipient: requestDoc.sender,
    sender: req.user._id,
    type: 'REQUEST_REJECTED',
    title: 'Exchange Request Declined',
    message: `${req.user.fullName} declined your exchange request for ${requestDoc.requestedSkillTitle}.`,
    link: '/requests/outgoing',
  });

  return sendResponse(res, 200, 'Exchange request rejected.', { request: requestDoc });
});

exports.cancelRequest = asyncHandler(async (req, res, next) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id);
  if (!requestDoc) {
    return next(new AppError('Exchange request not found.', 404));
  }

  if (requestDoc.sender.toString() !== req.user._id.toString()) {
    return next(new AppError('Only the sender can cancel this pending request.', 403));
  }

  if (requestDoc.status !== 'Pending') {
    return next(new AppError(`Only pending requests can be cancelled (current: "${requestDoc.status}").`, 400));
  }

  requestDoc.status = 'Cancelled';
  requestDoc.respondedAt = new Date();
  await requestDoc.save();

  return sendResponse(res, 200, 'Exchange request cancelled.', { request: requestDoc });
});
