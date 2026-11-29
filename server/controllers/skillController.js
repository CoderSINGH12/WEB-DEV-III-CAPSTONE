const { Skill, SkillCategory, User } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getSkills = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    experience = '',
    mode = '',
    username = '',
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const query = { isActive: true };

  if (category) {
    query.categoryName = new RegExp(`^${category.trim()}$`, 'i');
  }

  if (experience && ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(experience)) {
    query.experienceLevel = experience;
  }

  if (mode && ['Online', 'Offline', 'Both'].includes(mode)) {
    query.teachingMode = mode;
  }

  if (username) {
    const matchedOwners = await User.find({
      username: new RegExp(username.trim(), 'i'),
      status: 'active',
    }).select('_id');
    query.owner = { $in: matchedOwners.map((u) => u._id) };
  }

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    const matchedOwners = await User.find({
      $or: [{ username: regex }, { fullName: regex }],
      status: 'active',
    }).select('_id');

    query.$or = [
      { title: regex },
      { description: regex },
      { tags: regex },
      { desiredExchangeSkills: regex },
      { owner: { $in: matchedOwners.map((u) => u._id) } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'popular') sortOption = { viewsCount: -1, createdAt: -1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };
  if (sort === 'title') sortOption = { title: 1 };

  const [skills, total] = await Promise.all([
    Skill.find(query)
      .populate('owner', 'fullName username avatar ratingAverage completedSessionsCount location preferredMode')
      .populate('category', 'name slug icon')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Skill.countDocuments(query),
  ]);

  return sendResponse(
    res,
    200,
    'Skills fetched successfully.',
    { skills },
    {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    }
  );
});

exports.getMySkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({ owner: req.user._id })
    .populate('category', 'name slug icon')
    .sort({ createdAt: -1 });
  return sendResponse(res, 200, 'Your skill listings fetched.', { skills });
});

exports.getSkillById = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findById(req.params.id)
    .populate('owner', 'fullName username avatar bio location education ratingAverage ratingCount completedSessionsCount experienceLevel availability preferredMode skillsToTeach skillsToLearn')
    .populate('category', 'name slug description icon');

  if (!skill) {
    return next(new AppError('Skill listing not found.', 404));
  }

  skill.viewsCount += 1;
  await skill.save({ validateBeforeSave: false });

  return sendResponse(res, 200, 'Skill details fetched.', { skill });
});

exports.createSkill = asyncHandler(async (req, res, next) => {
  const {
    title,
    category,
    description,
    experienceLevel,
    teachingMode,
    availability,
    desiredExchangeSkills,
    tags,
  } = req.body;

  // Accept either category ObjectId or category name
  let categoryDoc = null;
  if (category.match(/^[0-9a-fA-F]{24}$/)) {
    categoryDoc = await SkillCategory.findById(category);
  } else {
    categoryDoc = await SkillCategory.findOne({ name: new RegExp(`^${category.trim()}$`, 'i') });
  }

  if (!categoryDoc) {
    return next(new AppError('Selected skill category does not exist.', 400));
  }

  const skill = await Skill.create({
    title,
    category: categoryDoc._id,
    categoryName: categoryDoc.name,
    description,
    experienceLevel: experienceLevel || req.user.experienceLevel || 'Intermediate',
    teachingMode: teachingMode || req.user.preferredMode || 'Online',
    availability: availability || 'Flexible / Evenings',
    owner: req.user._id,
    desiredExchangeSkills: Array.isArray(desiredExchangeSkills) ? desiredExchangeSkills : [],
    tags: Array.isArray(tags) ? tags : [],
  });

  const populated = await skill.populate('owner', 'fullName username avatar ratingAverage');

  return sendResponse(res, 201, 'Skill listing created successfully.', { skill: populated });
});

exports.updateSkill = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    return next(new AppError('Skill listing not found.', 404));
  }

  if (skill.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to update this skill listing.', 403));
  }

  const fields = [
    'title',
    'description',
    'experienceLevel',
    'teachingMode',
    'availability',
    'desiredExchangeSkills',
    'tags',
    'isActive',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      skill[field] = req.body[field];
    }
  }

  if (req.body.category) {
    const categoryDoc = req.body.category.match(/^[0-9a-fA-F]{24}$/)
      ? await SkillCategory.findById(req.body.category)
      : await SkillCategory.findOne({ name: new RegExp(`^${req.body.category.trim()}$`, 'i') });

    if (!categoryDoc) {
      return next(new AppError('Invalid skill category.', 400));
    }
    skill.category = categoryDoc._id;
    skill.categoryName = categoryDoc.name;
  }

  await skill.save();
  return sendResponse(res, 200, 'Skill listing updated.', { skill });
});

exports.deleteSkill = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    return next(new AppError('Skill listing not found.', 404));
  }

  if (skill.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to delete this skill listing.', 403));
  }

  await skill.deleteOne();
  return sendResponse(res, 200, 'Skill listing deleted successfully.');
});
