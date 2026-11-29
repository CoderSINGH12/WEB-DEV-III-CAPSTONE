const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Skill title is required'],
      trim: true,
      minlength: [2, 'Skill title must be at least 2 characters'],
      maxlength: [100, 'Skill title cannot exceed 100 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillCategory',
      required: [true, 'Skill category is required'],
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Skill description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [1200, 'Description cannot exceed 1200 characters'],
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      required: true,
      default: 'Intermediate',
    },
    teachingMode: {
      type: String,
      enum: ['Online', 'Offline', 'Both'],
      default: 'Online',
    },
    availability: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'Weekends & Evenings',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    desiredExchangeSkills: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

skillSchema.index({ title: 'text', description: 'text', tags: 'text' });
skillSchema.index({ title: 1 });
skillSchema.index({ category: 1, isActive: 1 });
skillSchema.index({ categoryName: 1, experienceLevel: 1 });
skillSchema.index({ owner: 1, isActive: 1 });
skillSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Skill', skillSchema);
