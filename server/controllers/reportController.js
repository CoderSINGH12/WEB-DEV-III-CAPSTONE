const { Report, User, Skill, Review } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.createReport = asyncHandler(async (req, res, next) => {
  const { targetType, targetId, reason, description } = req.body;

  const payload = {
    reporter: req.user._id,
    targetType,
    reason,
    description: description.trim(),
  };

  if (targetType === 'User') {
    if (targetId === req.user._id.toString()) {
      return next(new AppError('You cannot report yourself.', 400));
    }
    const user = await User.findById(targetId);
    if (!user) return next(new AppError('Reported user not found.', 404));
    payload.targetUser = user._id;
  } else if (targetType === 'Skill') {
    const skill = await Skill.findById(targetId);
    if (!skill) return next(new AppError('Reported skill listing not found.', 404));
    payload.targetSkill = skill._id;
    payload.targetUser = skill.owner;
  } else if (targetType === 'Review') {
    const review = await Review.findById(targetId);
    if (!review) return next(new AppError('Reported review not found.', 404));
    payload.targetReview = review._id;
    payload.targetUser = review.reviewer;
  }

  const report = await Report.create(payload);
  return sendResponse(res, 201, 'Report submitted to moderators.', { report });
});

exports.getMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ reporter: req.user._id }).sort({ createdAt: -1 });
  return sendResponse(res, 200, 'Your submitted reports fetched.', { reports });
});
