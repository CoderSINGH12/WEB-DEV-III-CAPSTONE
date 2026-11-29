const {
  User,
  Skill,
  ExchangeRequest,
  Report,
  Review,
  CreditTransaction,
} = require('../models');
const { getAdminAnalytics } = require('../services/analyticsService');
const { recordCreditTransaction } = require('../services/creditService');
const { createNotification } = require('../services/notificationService');
const { recalculateUserRating } = require('./reviewController');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getDashboard = asyncHandler(async (req, res) => {
  const analytics = await getAdminAnalytics();
  return sendResponse(res, 200, 'Admin dashboard analytics fetched.', analytics);
});

exports.getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getAdminAnalytics();
  const suspiciousCredits = await CreditTransaction.aggregate([
    {
      $group: {
        _id: '$user',
        txCount: { $sum: 1 },
        totalNet: { $sum: '$amount' },
      },
    },
    { $match: { $or: [{ txCount: { $gte: 10 } }, { totalNet: { $gte: 40 } }] } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        username: '$user.username',
        fullName: '$user.fullName',
        txCount: 1,
        totalNet: 1,
      },
    },
  ]);

  return sendResponse(res, 200, 'Platform analytics fetched.', {
    ...analytics,
    suspiciousCredits,
  });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const { search = '', status = '', role = '', page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const query = {};
  if (status && ['active', 'suspended'].includes(status)) query.status = status;
  if (role && ['user', 'admin'].includes(role)) query.role = role;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ fullName: regex }, { username: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  return sendResponse(
    res,
    200,
    'Admin users list fetched.',
    { users },
    { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) }
  );
});

exports.updateUserStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  if (!['active', 'suspended'].includes(status)) {
    return next(new AppError('Status must be "active" or "suspended".', 400));
  }

  if (req.params.id === req.user._id.toString()) {
    return next(new AppError('You cannot suspend your own administrator account.', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  return sendResponse(res, 200, `User status updated to ${status}.`, { user });
});

exports.adjustUserCredits = asyncHandler(async (req, res, next) => {
  const { amount, reason } = req.body;
  const parsedAmount = parseInt(amount, 10);
  if (!parsedAmount || Number.isNaN(parsedAmount)) {
    return next(new AppError('A non-zero integer credit adjustment is required.', 400));
  }

  const result = await recordCreditTransaction({
    userId: req.params.id,
    type: 'ADMIN_ADJUSTMENT',
    amount: parsedAmount,
    description: reason?.trim() || 'Administrator credit adjustment',
    createdBy: req.user._id,
  });

  return sendResponse(res, 200, 'User skill credits adjusted.', result);
});

exports.getSkills = asyncHandler(async (req, res) => {
  const { search = '', flagged = '', active = '' } = req.query;
  const query = {};
  if (flagged === 'true') query.isFlagged = true;
  if (active === 'true') query.isActive = true;
  if (active === 'false') query.isActive = false;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { categoryName: regex }];
  }

  const skills = await Skill.find(query)
    .populate('owner', 'fullName username email status')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Admin skills list fetched.', { skills });
});

exports.moderateSkill = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    return next(new AppError('Skill listing not found.', 404));
  }

  if (req.body.isActive !== undefined) skill.isActive = Boolean(req.body.isActive);
  if (req.body.isFlagged !== undefined) skill.isFlagged = Boolean(req.body.isFlagged);
  await skill.save();

  return sendResponse(res, 200, 'Skill moderation status updated.', { skill });
});

exports.getExchanges = asyncHandler(async (req, res) => {
  const exchanges = await ExchangeRequest.find()
    .populate('sender', 'fullName username')
    .populate('receiver', 'fullName username')
    .sort({ createdAt: -1 })
    .limit(100);

  return sendResponse(res, 200, 'Platform exchange requests fetched.', { exchanges });
});

exports.getReports = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const query = status ? { status } : {};

  const reports = await Report.find(query)
    .populate('reporter', 'fullName username email')
    .populate('targetUser', 'fullName username status')
    .populate('targetSkill', 'title categoryName isActive')
    .populate('targetReview', 'rating comment isHidden')
    .populate('reviewedBy', 'fullName username')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Reports fetched.', { reports });
});

exports.updateReport = asyncHandler(async (req, res, next) => {
  const { status, adminNotes = '', action = 'none' } = req.body;
  if (!['Open', 'Under Review', 'Resolved', 'Dismissed'].includes(status)) {
    return next(new AppError('Invalid report status.', 400));
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    return next(new AppError('Report not found.', 404));
  }

  report.status = status;
  report.adminNotes = adminNotes;
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  await report.save();

  // Optional direct moderation action alongside resolving
  if (action === 'suspend_user' && report.targetUser) {
    await User.findByIdAndUpdate(report.targetUser, { status: 'suspended' });
  } else if (action === 'deactivate_skill' && report.targetSkill) {
    await Skill.findByIdAndUpdate(report.targetSkill, { isActive: false, isFlagged: true });
  } else if (action === 'hide_review' && report.targetReview) {
    const rev = await Review.findByIdAndUpdate(
      report.targetReview,
      { isHidden: true, moderationNote: adminNotes || 'Hidden by administrator' },
      { new: true }
    );
    if (rev) await recalculateUserRating(rev.reviewee);
  }

  await createNotification({
    recipient: report.reporter,
    sender: req.user._id,
    type: 'REPORT_UPDATE',
    title: 'Report Status Updated',
    message: `Your moderation report status is now "${status}".`,
    link: '/notifications',
  });

  return sendResponse(res, 200, 'Report updated successfully.', { report });
});

exports.getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('reviewer', 'fullName username')
    .populate('reviewee', 'fullName username')
    .populate('session', 'skillTitle')
    .sort({ createdAt: -1 })
    .limit(100);

  return sendResponse(res, 200, 'Reviews fetched for moderation.', { reviews });
});

exports.moderateReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return next(new AppError('Review not found.', 404));
  }

  review.isHidden = Boolean(req.body.isHidden);
  if (req.body.moderationNote !== undefined) {
    review.moderationNote = req.body.moderationNote;
  }
  await review.save();
  await recalculateUserRating(review.reviewee);

  return sendResponse(res, 200, 'Review moderation updated.', { review });
});
