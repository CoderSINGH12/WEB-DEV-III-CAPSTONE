const { User, Skill } = require('../models');
const { calculateCompatibility } = require('../services/matchingService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getMatches = asyncHandler(async (req, res) => {
  const { minScore = 0, mutualOnly = 'false', skill = '' } = req.query;
  const minScoreNum = Math.max(0, Math.min(100, parseInt(minScore, 10) || 0));

  const query = {
    _id: { $ne: req.user._id },
    role: 'user',
    status: 'active',
  };

  if (skill) {
    query['skillsToTeach.name'] = new RegExp(skill.trim(), 'i');
  }

  const candidates = await User.find(query).select('-email');

  let matches = candidates.map((candidate) => {
    const scoreData = calculateCompatibility(req.user, candidate);
    return {
      user: candidate,
      ...scoreData,
    };
  });

  if (mutualOnly === 'true') {
    matches = matches.filter((m) => m.isMutualExchange);
  }

  matches = matches
    .filter((m) => m.matchScore >= minScoreNum)
    .sort((a, b) => {
      if (a.isMutualExchange !== b.isMutualExchange) {
        return a.isMutualExchange ? -1 : 1;
      }
      return b.matchScore - a.matchScore;
    });

  return sendResponse(res, 200, 'Compatible skill matches calculated.', {
    matches,
    totalMatches: matches.length,
  });
});

exports.getMatchWithUser = asyncHandler(async (req, res, next) => {
  if (req.params.userId === req.user._id.toString()) {
    return next(new AppError('Cannot compute match compatibility with yourself.', 400));
  }

  const targetUser = await User.findById(req.params.userId).select('-email');
  if (!targetUser || targetUser.status !== 'active') {
    return next(new AppError('Target user not found.', 404));
  }

  const compatibility = calculateCompatibility(req.user, targetUser);
  const skills = await Skill.find({ owner: targetUser._id, isActive: true });

  return sendResponse(res, 200, 'Match compatibility computed.', {
    user: targetUser,
    skills,
    ...compatibility,
  });
});
