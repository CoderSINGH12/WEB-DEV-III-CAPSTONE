const { CreditTransaction } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getBalance = asyncHandler(async (req, res) => {
  const transactions = await CreditTransaction.find({ user: req.user._id });

  const earned = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const spent = Math.abs(
    transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)
  );

  return sendResponse(res, 200, 'Skill credit balance fetched.', {
    balance: req.user.skillCredits,
    earned,
    spent,
  });
});

exports.getHistory = asyncHandler(async (req, res) => {
  const transactions = await CreditTransaction.find({ user: req.user._id })
    .populate('relatedSession', 'skillTitle scheduledDate mode')
    .sort({ createdAt: -1 });

  const earned = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const spent = Math.abs(
    transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)
  );

  return sendResponse(res, 200, 'Credit transaction history fetched.', {
    balance: req.user.skillCredits,
    earned,
    spent,
    transactions,
  });
});
