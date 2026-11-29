const {
  User,
  Skill,
  ExchangeRequest,
  Session,
  Notification,
  Review,
} = require('../models');
const { uploadImageBuffer, isCloudinaryConfigured } = require('../config/cloudinary');
const { calculateCompatibility } = require('../services/matchingService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getUsers = asyncHandler(async (req, res) => {
  const { search = '', skill = '', mode = '', page = 1, limit = 12 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const query = { role: 'user', status: 'active' };
  if (req.user) {
    query._id = { $ne: req.user._id };
  }

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { fullName: regex },
      { username: regex },
      { bio: regex },
      { 'skillsToTeach.name': regex },
    ];
  }

  if (skill) {
    query['skillsToTeach.name'] = new RegExp(skill.trim(), 'i');
  }

  if (mode && ['Online', 'Offline', 'Both'].includes(mode)) {
    query.preferredMode = mode;
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-email')
      .sort({ ratingAverage: -1, completedSessionsCount: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  return sendResponse(
    res,
    200,
    'Users fetched successfully.',
    { users },
    {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    }
  );
});

exports.getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-email');
  if (!user || user.status === 'suspended') {
    return next(new AppError('User profile not found.', 404));
  }

  const [skills, reviews] = await Promise.all([
    Skill.find({ owner: user._id, isActive: true }).sort({ createdAt: -1 }),
    Review.find({ reviewee: user._id, isHidden: false })
      .populate('reviewer', 'fullName username avatar')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  const userObj = user.toJSON();
  userObj.profileCompletion = user.computeProfileCompletion();

  return sendResponse(res, 200, 'User profile fetched.', {
    user: userObj,
    skills,
    reviews,
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  // Strictly whitelist editable profile fields; never allow role, status, or skillCredits edits
  const allowedFields = [
    'fullName',
    'bio',
    'location',
    'education',
    'skillsToTeach',
    'skillsToLearn',
    'experienceLevel',
    'availability',
    'preferredMode',
    'portfolioUrl',
    'githubUrl',
  ];

  const user = await User.findById(req.user._id);
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  }

  if (req.body.avatarUrl !== undefined && typeof req.body.avatarUrl === 'string') {
    user.avatar = {
      url: req.body.avatarUrl.trim(),
      publicId: '',
    };
  }

  await user.save();
  const userObj = user.toJSON();
  userObj.profileCompletion = user.computeProfileCompletion();

  return sendResponse(res, 200, 'Profile updated successfully.', { user: userObj });
});

exports.uploadProfileAvatar = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please select an image file to upload.', 400));
  }

  let avatarPayload;
  if (isCloudinaryConfigured) {
    avatarPayload = await uploadImageBuffer(req.file.buffer, 'skillswap/avatars');
  } else {
    // Fallback for local dev without Cloudinary keys: store compact base64 data URI
    const base64 = req.file.buffer.toString('base64');
    avatarPayload = {
      url: `data:${req.file.mimetype};base64,${base64}`,
      publicId: '',
    };
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarPayload },
    { new: true }
  );

  const userObj = user.toJSON();
  userObj.profileCompletion = user.computeProfileCompletion();

  return sendResponse(res, 200, 'Profile picture updated.', { user: userObj });
});

exports.getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    mySkills,
    pendingIncomingCount,
    pendingOutgoingCount,
    acceptedExchangesCount,
    upcomingSessions,
    completedSessionsCount,
    recentNotifications,
    candidateUsers,
    recentRequests,
  ] = await Promise.all([
    Skill.find({ owner: userId, isActive: true }).sort({ createdAt: -1 }),
    ExchangeRequest.countDocuments({ receiver: userId, status: 'Pending' }),
    ExchangeRequest.countDocuments({ sender: userId, status: 'Pending' }),
    ExchangeRequest.countDocuments({
      $or: [{ sender: userId }, { receiver: userId }],
      status: 'Accepted',
    }),
    Session.find({
      $or: [{ teacher: userId }, { learner: userId }],
      status: { $in: ['Scheduled', 'Rescheduled'] },
      scheduledDate: { $gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    })
      .populate('teacher', 'fullName username avatar')
      .populate('learner', 'fullName username avatar')
      .sort({ scheduledDate: 1 })
      .limit(5),
    Session.countDocuments({
      $or: [{ teacher: userId }, { learner: userId }],
      status: 'Completed',
    }),
    Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(6),
    User.find({ _id: { $ne: userId }, role: 'user', status: 'active' })
      .select('-email')
      .limit(25),
    ExchangeRequest.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'fullName username avatar')
      .populate('receiver', 'fullName username avatar')
      .sort({ updatedAt: -1 })
      .limit(5),
  ]);

  const suggestedMatches = candidateUsers
    .map((candidate) => ({
      user: candidate,
      ...calculateCompatibility(req.user, candidate),
    }))
    .filter((m) => m.matchScore >= 25)
    .sort((a, b) => {
      if (a.isMutualExchange !== b.isMutualExchange) {
        return a.isMutualExchange ? -1 : 1;
      }
      return b.matchScore - a.matchScore;
    })
    .slice(0, 4);

  return sendResponse(res, 200, 'Dashboard data fetched.', {
    profileCompletion: req.user.computeProfileCompletion(),
    skillCredits: req.user.skillCredits,
    skillsOfferedCount: req.user.skillsToTeach?.length || 0,
    skillsWantedCount: req.user.skillsToLearn?.length || 0,
    myListingsCount: mySkills.length,
    pendingIncomingCount,
    pendingOutgoingCount,
    acceptedExchangesCount,
    completedSessionsCount,
    upcomingSessions,
    suggestedMatches,
    recentNotifications,
    recentActivity: recentRequests,
  });
});
