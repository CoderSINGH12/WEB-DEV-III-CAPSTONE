const { SkillCategory, Skill } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await SkillCategory.find({ isActive: true }).sort({ name: 1 }).lean();

  const counts = await Skill.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', skillCount: { $sum: 1 } } },
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.skillCount]));

  const enriched = categories.map((cat) => ({
    ...cat,
    skillCount: countMap[cat._id.toString()] || 0,
  }));

  return sendResponse(res, 200, 'Categories fetched successfully.', { categories: enriched });
});

exports.createCategory = asyncHandler(async (req, res, next) => {
  const { name, description, icon } = req.body;
  if (!name || name.trim().length < 2) {
    return next(new AppError('Category name must be at least 2 characters.', 400));
  }

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const existing = await SkillCategory.findOne({ $or: [{ name: name.trim() }, { slug }] });
  if (existing) {
    return next(new AppError('Category already exists.', 409));
  }

  const category = await SkillCategory.create({
    name: name.trim(),
    slug,
    description: description || '',
    icon: icon || 'Layers',
  });

  return sendResponse(res, 201, 'Category created successfully.', { category });
});

exports.updateCategory = asyncHandler(async (req, res, next) => {
  const category = await SkillCategory.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }

  if (req.body.name) {
    category.name = req.body.name.trim();
    category.slug = req.body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.icon !== undefined) category.icon = req.body.icon;
  if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

  await category.save();
  return sendResponse(res, 200, 'Category updated.', { category });
});
