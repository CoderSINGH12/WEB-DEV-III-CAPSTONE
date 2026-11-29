const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requestedSkill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      default: null,
    },
    requestedSkillTitle: {
      type: String,
      required: [true, 'Requested skill is required'],
      trim: true,
      maxlength: 100,
    },
    offeredSkill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      default: null,
    },
    offeredSkillTitle: {
      type: String,
      required: [true, 'Offered skill is required'],
      trim: true,
      maxlength: 100,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [600, 'Message cannot exceed 600 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

exchangeRequestSchema.index({ sender: 1, status: 1, createdAt: -1 });
exchangeRequestSchema.index({ receiver: 1, status: 1, createdAt: -1 });
exchangeRequestSchema.index({ status: 1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
