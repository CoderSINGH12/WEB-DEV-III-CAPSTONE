const mongoose = require('mongoose');
const { Review, Session, User } = require('../models');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const recalculateUserRating = async (userId) => {
  const agg = await Review.aggregate([
    {
      $match: {
        reviewee: new mongoose.Types.ObjectId(userId),
        isHidden: false,
      },
    },
    {
      $group: {
        _id: '$reviewee',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = agg.length > 0 ? Number(agg[0].avgRating.toFixed(2)) : 0;
  const ratingCount = agg.length > 0 ? agg[0].count : 0;

  await User.findByIdAndUpdate(userId, { ratingAverage, ratingCount });
  return { ratingAverage, ratingCount };
};

exports.createReview = asyncHandler(async (req, res, next) => {
  const { sessionId, rating, comment } = req.body;

  const session = await Session.findById(sessionId);
  if (!session) {
    return next(new AppError('Session not found.', 404));
  }

  if (session.status !== 'Completed') {
    return next(new AppError('You can only review a completed session.', 400));
  }

  const reviewerId = req.user._id.toString();
  const teacherId = session.teacher.toString();
  const learnerId = session.learner.toString();

  if (reviewerId !== teacherId && reviewerId !== learnerId) {
    return next(new AppError('Only participants of this session can leave a review.', 403));
  }

  const existingReview = await Review.findOne({
    session: session._id,
    reviewer: req.user._id,
  });

  if (existingReview) {
    return next(new AppError('You have already submitted a review for this session.', 409));
  }

  const revieweeId = reviewerId === teacherId ? learnerId : teacherId;

  const review = await Review.create({
    session: session._id,
    reviewer: req.user._id,
    reviewee: revieweeId,
    rating: Number(rating),
    comment: comment.trim(),
  });

  const updatedStats = await recalculateUserRating(revieweeId);

  await createNotification({
    recipient: revieweeId,
    sender: req.user._id,
    type: 'REVIEW_RECEIVED',
    title: 'New Partner Review',
    message: `${req.user.fullName} rated your "${session.skillTitle}" session ${rating}/5.`,
    link: '/reviews',
  });

  const populated = await review.populate([
    { path: 'reviewer', select: 'fullName username avatar' },
    { path: 'reviewee', select: 'fullName username avatar' },
    { path: 'session', select: 'skillTitle scheduledDate' },
  ]);

  return sendResponse(res, 201, 'Review submitted successfully.', {
    review: populated,
    partnerRating: updatedStats,
  });
});

exports.getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({
    reviewee: req.params.userId,
    isHidden: false,
  })
    .populate('reviewer', 'fullName username avatar')
    .populate('session', 'skillTitle scheduledDate')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'User reviews fetched.', { reviews });
});

exports.getMyReviews = asyncHandler(async (req, res) => {
  const [received, given, completedSessions] = await Promise.all([
    Review.find({ reviewee: req.user._id, isHidden: false })
      .populate('reviewer', 'fullName username avatar')
      .populate('session', 'skillTitle scheduledDate')
      .sort({ createdAt: -1 }),
    Review.find({ reviewer: req.user._id })
      .populate('reviewee', 'fullName username avatar')
      .populate('session', 'skillTitle scheduledDate')
      .sort({ createdAt: -1 }),
    Session.find({
      $or: [{ teacher: req.user._id }, { learner: req.user._id }],
      status: 'Completed',
    })
      .populate('teacher', 'fullName username avatar')
      .populate('learner', 'fullName username avatar')
      .sort({ updatedAt: -1 }),
  ]);

  const reviewedSessionIds = new Set(given.map((r) => r.session?._id?.toString()));
  const pendingReviewSessions = completedSessions.filter(
    (s) => !reviewedSessionIds.has(s._id.toString())
  );

  return sendResponse(res, 200, 'Reviews summary fetched.', {
    received,
    given,
    pendingReviewSessions,
    averageRating: req.user.ratingAverage,
    ratingCount: req.user.ratingCount,
  });
});

exports.recalculateUserRating = recalculateUserRating;
