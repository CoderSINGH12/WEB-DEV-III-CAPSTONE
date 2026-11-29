const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User, CreditTransaction } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const formatUserPayload = (user) => {
  const obj = user.toJSON();
  obj.profileCompletion = user.computeProfileCompletion();
  return obj;
};

exports.register = asyncHandler(async (req, res, next) => {
  const { fullName, username, email, password } = req.body;

  const existing = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
  });

  if (existing) {
    const field = existing.email === email.toLowerCase() ? 'Email' : 'Username';
    return next(new AppError(`${field} is already registered.`, 409));
  }

  // Explicitly force role: 'user' to prevent privilege escalation on signup
  const user = await User.create({
    fullName,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password,
    role: 'user',
    skillCredits: 5,
  });

  await CreditTransaction.create({
    user: user._id,
    type: 'WELCOME_BONUS',
    amount: 5,
    balanceAfter: 5,
    description: 'Welcome starter credits upon joining SkillSwap',
    createdBy: user._id,
  });

  const token = signToken(user);

  return sendResponse(res, 201, 'Registration successful.', {
    token,
    user: formatUserPayload(user),
  });
});

exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (user.status === 'suspended') {
    return next(new AppError('Your account has been suspended. Contact administrator.', 403));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  user.lastActiveAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);

  return sendResponse(res, 200, 'Login successful.', {
    token,
    user: formatUserPayload(user),
  });
});

exports.logout = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Logged out successfully.');
});

exports.getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Authenticated user fetched.', {
    user: formatUserPayload(req.user),
  });
});

exports.changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  user.password = newPassword;
  await user.save();

  return sendResponse(res, 200, 'Password updated successfully.');
});
