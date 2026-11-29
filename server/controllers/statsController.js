const { Skill, Review } = require('../models');
const { getPublicPlatformStats } = require('../services/analyticsService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getPublicLandingData = asyncHandler(async (req, res) => {
  const [stats, featuredSkills, recentReviews] = await Promise.all([
    getPublicPlatformStats(),
    Skill.find({ isActive: true })
      .populate('owner', 'fullName username avatar ratingAverage location')
      .sort({ viewsCount: -1, createdAt: -1 })
      .limit(6),
    Review.find({ isHidden: false, rating: { $gte: 4 } })
      .populate('reviewer', 'fullName username avatar education')
      .populate('session', 'skillTitle')
      .sort({ createdAt: -1 })
      .limit(3),
  ]);

  return sendResponse(res, 200, 'Landing platform statistics fetched.', {
    stats,
    featuredSkills,
    seededTestimonials: recentReviews,
  });
});
