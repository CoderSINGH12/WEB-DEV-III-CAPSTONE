const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    exchangeRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExchangeRequest',
      required: true,
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      default: null,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillTitle: {
      type: String,
      required: [true, 'Skill title is required'],
      trim: true,
      maxlength: 120,
    },
    exchangeType: {
      type: String,
      enum: ['Mutual', 'Credit'],
      default: 'Mutual',
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date and time are required'],
    },
    durationMinutes: {
      type: Number,
      required: true,
      enum: [30, 45, 60, 90, 120],
      default: 60,
    },
    mode: {
      type: String,
      enum: ['Online', 'Offline'],
      default: 'Online',
    },
    meetingDetails: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    completionConfirmations: {
      teacherConfirmed: { type: Boolean, default: false },
      learnerConfirmed: { type: Boolean, default: false },
      teacherConfirmedAt: { type: Date, default: null },
      learnerConfirmedAt: { type: Date, default: null },
    },
    creditsAwarded: {
      type: Boolean,
      default: false,
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { timestamps: true }
);

sessionSchema.index({ scheduledDate: 1, status: 1 });
sessionSchema.index({ teacher: 1, scheduledDate: 1 });
sessionSchema.index({ learner: 1, scheduledDate: 1 });
sessionSchema.index({ exchangeRequest: 1 });

module.exports = mongoose.model('Session', sessionSchema);
