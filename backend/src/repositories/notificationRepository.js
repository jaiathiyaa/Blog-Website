import Notification from '../models/Notification.js';

export const create = async (notificationData) => {
  return await Notification.create(notificationData);
};

export const findByRecipient = async (recipientId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const notifications = await Notification.find({ recipient: recipientId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('sender', 'name role')
    .populate('blog', 'title slug')
    .lean()
    .exec();

  const total = await Notification.countDocuments({ recipient: recipientId });
  const unreadCount = await Notification.countDocuments({ recipient: recipientId, isRead: false });

  return { notifications, total, unreadCount };
};

export const markAsRead = async (id, recipientId) => {
  return await Notification.findOneAndUpdate(
    { _id: id, recipient: recipientId },
    { isRead: true },
    { new: true }
  );
};

export const markAllAsRead = async (recipientId) => {
  return await Notification.updateMany(
    { recipient: recipientId, isRead: false },
    { isRead: true }
  );
};
