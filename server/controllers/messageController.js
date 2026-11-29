const { Conversation, Message } = require('../models');
const { getSocketIO, createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

exports.getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate('participants', 'fullName username avatar lastActiveAt')
    .populate('exchangeRequest', 'requestedSkillTitle offeredSkillTitle status')
    .sort({ updatedAt: -1 });

  return sendResponse(res, 200, 'Conversations fetched.', { conversations });
});

exports.getMessages = asyncHandler(async (req, res, next) => {
  const { conversationId } = req.params;
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    return next(new AppError('Conversation not found.', 404));
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === req.user._id.toString()
  );

  if (!isParticipant) {
    return next(new AppError('You are not authorized to access this conversation.', 403));
  }

  const messages = await Message.find({ conversation: conversationId })
    .populate('sender', 'fullName username avatar')
    .sort({ createdAt: 1 });

  // Mark unread messages as read for current user
  await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: req.user._id },
      'readBy.user': { $ne: req.user._id },
    },
    {
      $push: { readBy: { user: req.user._id, readAt: new Date() } },
    }
  );

  conversation.unreadCounts.set(req.user._id.toString(), 0);
  await conversation.save();

  return sendResponse(res, 200, 'Messages fetched.', { messages });
});

exports.sendMessage = asyncHandler(async (req, res, next) => {
  const { conversationId, content } = req.body;

  if (!conversationId || !content || !content.trim()) {
    return next(new AppError('Conversation ID and message content are required.', 400));
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    return next(new AppError('Conversation not found.', 404));
  }

  const senderId = req.user._id.toString();
  const isParticipant = conversation.participants.some((p) => p.toString() === senderId);
  if (!isParticipant) {
    return next(new AppError('You are not authorized to message in this conversation.', 403));
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    content: content.trim(),
    readBy: [{ user: req.user._id }],
  });

  conversation.lastMessage = {
    text: content.trim().slice(0, 120),
    sender: req.user._id,
    sentAt: message.createdAt,
  };

  for (const participantId of conversation.participants) {
    const pid = participantId.toString();
    if (pid !== senderId) {
      const currentUnread = conversation.unreadCounts.get(pid) || 0;
      conversation.unreadCounts.set(pid, currentUnread + 1);
    }
  }
  await conversation.save();

  const populated = await message.populate('sender', 'fullName username avatar');

  const io = getSocketIO();
  if (io) {
    io.to(`conversation:${conversation._id.toString()}`).emit('message:new', populated);
  }

  const recipientId = conversation.participants.find((p) => p.toString() !== senderId);
  if (recipientId) {
    await createNotification({
      recipient: recipientId,
      sender: req.user._id,
      type: 'MESSAGE_RECEIVED',
      title: `New message from ${req.user.fullName}`,
      message: content.trim().slice(0, 100),
      link: `/chat/${conversation._id}`,
    });
  }

  return sendResponse(res, 201, 'Message sent.', { message: populated });
});
