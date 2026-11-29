const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User, Conversation, Message } = require('../models');
const { setSocketIO, createNotification } = require('../services/notificationService');

// Maps userId -> Set of active socketIds (supports multiple open browser tabs)
const onlineUsers = new Map();

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

const initSockets = (io) => {
  setSocketIO(io);

  // Authenticate every socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication token required for WebSocket connection.'));
      }

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id);
      if (!user || user.status === 'suspended') {
        return next(new Error('Unauthorized or suspended account.'));
      }

      socket.user = user;
      return next();
    } catch (err) {
      return next(new Error('Invalid or expired authentication token.'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);

    // Join personal room for real-time notifications
    socket.join(`user:${userId}`);

    await User.findByIdAndUpdate(userId, { lastActiveAt: new Date() });

    io.emit('users:online', getOnlineUserIds());
    socket.emit('users:online', getOnlineUserIds());

    socket.on('join_conversation', async (conversationId, ack) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
          if (ack) ack({ ok: false, error: 'Conversation not found.' });
          return;
        }

        const isParticipant = conversation.participants.some(
          (p) => p.toString() === userId
        );
        if (!isParticipant) {
          if (ack) ack({ ok: false, error: 'Access denied to this conversation.' });
          return;
        }

        socket.join(`conversation:${conversationId}`);
        if (ack) ack({ ok: true, conversationId });
      } catch (err) {
        if (ack) ack({ ok: false, error: 'Failed to join conversation.' });
      }
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on('typing_start', ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('typing:start', {
        conversationId,
        userId,
        fullName: socket.user.fullName,
      });
    });

    socket.on('typing_stop', ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('typing:stop', {
        conversationId,
        userId,
      });
    });

    socket.on('mark_read', async ({ conversationId }) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) return;
        const isParticipant = conversation.participants.some(
          (p) => p.toString() === userId
        );
        if (!isParticipant) return;

        await Message.updateMany(
          {
            conversation: conversationId,
            sender: { $ne: socket.user._id },
            'readBy.user': { $ne: socket.user._id },
          },
          { $push: { readBy: { user: socket.user._id, readAt: new Date() } } }
        );

        conversation.unreadCounts.set(userId, 0);
        await conversation.save();

        io.to(`conversation:${conversationId}`).emit('message:read', {
          conversationId,
          readerId: userId,
          readAt: new Date(),
        });
      } catch (_) {
        // Ignore non-fatal read receipt error
      }
    });

    socket.on('send_message', async ({ conversationId, content }, ack) => {
      try {
        if (!conversationId || !content || !content.trim()) {
          if (ack) ack({ ok: false, error: 'Message content cannot be empty.' });
          return;
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
          if (ack) ack({ ok: false, error: 'Conversation not found.' });
          return;
        }

        const isParticipant = conversation.participants.some(
          (p) => p.toString() === userId
        );
        if (!isParticipant) {
          if (ack) ack({ ok: false, error: 'Unauthorized conversation access.' });
          return;
        }

        const message = await Message.create({
          conversation: conversation._id,
          sender: socket.user._id,
          content: content.trim(),
          readBy: [{ user: socket.user._id, readAt: new Date() }],
        });

        conversation.lastMessage = {
          text: content.trim().slice(0, 120),
          sender: socket.user._id,
          sentAt: message.createdAt,
        };

        for (const pid of conversation.participants) {
          const pStr = pid.toString();
          if (pStr !== userId) {
            const prev = conversation.unreadCounts.get(pStr) || 0;
            conversation.unreadCounts.set(pStr, prev + 1);
          }
        }
        await conversation.save();

        const populated = await message.populate('sender', 'fullName username avatar');

        io.to(`conversation:${conversationId}`).emit('message:new', populated);

        // Also notify recipient's personal room for chat badge + notification feed
        const recipientId = conversation.participants.find((p) => p.toString() !== userId);
        if (recipientId) {
          io.to(`user:${recipientId.toString()}`).emit('conversation:updated', {
            conversationId,
            lastMessage: conversation.lastMessage,
          });

          await createNotification({
            recipient: recipientId,
            sender: socket.user._id,
            type: 'MESSAGE_RECEIVED',
            title: `Message from ${socket.user.fullName}`,
            message: content.trim().slice(0, 100),
            link: `/chat/${conversationId}`,
          });
        }

        if (ack) ack({ ok: true, message: populated });
      } catch (err) {
        if (ack) ack({ ok: false, error: 'Failed to send message.' });
      }
    });

    socket.on('disconnect', async () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          await User.findByIdAndUpdate(userId, { lastActiveAt: new Date() }).catch(() => {});
        }
      }
      io.emit('users:online', getOnlineUserIds());
    });
  });

  return io;
};

module.exports = { initSockets, getOnlineUserIds };
