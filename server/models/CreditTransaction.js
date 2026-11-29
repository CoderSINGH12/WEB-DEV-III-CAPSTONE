const mongoose = require('mongoose');

const creditTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'WELCOME_BONUS',
        'SESSION_TAUGHT',
        'SESSION_LEARNED',
        'ADMIN_ADJUSTMENT',
        'REFUND',
      ],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    relatedSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

creditTransactionSchema.index({ user: 1, createdAt: -1 });
creditTransactionSchema.index(
  { relatedSession: 1, user: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { relatedSession: { $type: 'objectId' } },
  }
);

module.exports = mongoose.model('CreditTransaction', creditTransactionSchema);
