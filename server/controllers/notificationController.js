const { Notification } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate('sender', 'fullName username avatar')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  });

  return sendResponse(res, 200, 'Notifications fetched.', {
    notifications,
    unreadCount,
  });
});

exports.markNotificationRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) {
    return next(new AppError('Notification not found.', 404));
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to modify this notification.', 403));
  }

  notification.isRead = true;
  await notification.save();

  return sendResponse(res, 200, 'Notification marked as read.', { notification });
});

exports.markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  return sendResponse(res, 200, 'All notifications marked as read.');
});
