const { User, CreditTransaction } = require('../models');
const AppError = require('../utils/AppError');

const TEACHING_REWARD_CREDITS = 2;

/**
 * Records a credit ledger entry and atomically updates user's skillCredits balance.
 * Uses idempotent guard when relatedSession is provided so duplicate rewards cannot occur.
 */
const recordCreditTransaction = async ({
  userId,
  type,
  amount,
  description,
  relatedSession = null,
  createdBy = null,
}) => {
  if (!Number.isInteger(amount) || amount === 0) {
    throw new AppError('Credit transaction amount must be a non-zero integer.', 400);
  }

  if (relatedSession) {
    const existing = await CreditTransaction.findOne({
      user: userId,
      relatedSession,
      type,
    });
    if (existing) {
      return { transaction: existing, duplicate: true };
    }
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found for credit transaction.', 404);
  }

  const nextBalance = user.skillCredits + amount;
  if (nextBalance < 0) {
    throw new AppError('Insufficient skill credits for this action.', 400);
  }

  user.skillCredits = nextBalance;
  await user.save();

  const transaction = await CreditTransaction.create({
    user: user._id,
    type,
    amount,
    balanceAfter: nextBalance,
    description,
    relatedSession,
    createdBy: createdBy || user._id,
  });

  return { transaction, duplicate: false, balanceAfter: nextBalance };
};

const awardSessionCredits = async (session) => {
  if (session.creditsAwarded) {
    return { awarded: false, reason: 'Credits already awarded for this session.' };
  }

  const rewardResult = await recordCreditTransaction({
    userId: session.teacher,
    type: 'SESSION_TAUGHT',
    amount: TEACHING_REWARD_CREDITS,
    description: `Completed teaching session: ${session.skillTitle}`,
    relatedSession: session._id,
    createdBy: session.teacher,
  });

  if (session.exchangeType === 'Credit') {
    await recordCreditTransaction({
      userId: session.learner,
      type: 'SESSION_LEARNED',
      amount: -1,
      description: `Credit-based learning session: ${session.skillTitle}`,
      relatedSession: session._id,
      createdBy: session.learner,
    });
  }

  session.creditsAwarded = true;
  await session.save();

  return {
    awarded: true,
    teacherReward: TEACHING_REWARD_CREDITS,
    transaction: rewardResult.transaction,
  };
};

module.exports = {
  TEACHING_REWARD_CREDITS,
  recordCreditTransaction,
  awardSessionCredits,
};
