const { Notification } = require('../models');

let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const getSocketIO = () => ioInstance;

const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  link = '/dashboard',
  metadata = {},
}) => {
  const notification = await Notification.create({
    recipient,
    sender,
    type,
    title,
    message,
    link,
    metadata,
  });

  if (ioInstance) {
    ioInstance.to(`user:${recipient.toString()}`).emit('notification:new', notification);
  }

  return notification;
};

module.exports = {
  setSocketIO,
  getSocketIO,
  createNotification,
};
