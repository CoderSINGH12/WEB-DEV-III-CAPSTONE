const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: ['User', 'Skill', 'Review'],
      required: true,
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    targetSkill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      default: null,
    },
    targetReview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      default: null,
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      enum: [
        'Spam or misleading',
        'Harassment or inappropriate behavior',
        'Fake skill listing',
        'No-show or bad faith exchange',
        'Inappropriate review',
        'Other',
      ],
    },
    description: {
      type: String,
      required: [true, 'Please describe the issue'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [800, 'Description cannot exceed 800 characters'],
    },
    status: {
      type: String,
      enum: ['Open', 'Under Review', 'Resolved', 'Dismissed'],
      default: 'Open',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ targetType: 1 });

module.exports = mongoose.model('Report', reportSchema);
