import * as notificationRepository from '../repositories/notificationRepository.js';

export const getUserNotifications = async (userId, page, limit) => {
  return await notificationRepository.findByRecipient(userId, page, limit);
};

export const markNotificationRead = async (id, userId) => {
  const notification = await notificationRepository.markAsRead(id, userId);
  if (!notification) {
    throw new Error('Notification not found or unauthorized');
  }
  return notification;
};

export const markAllNotificationsRead = async (userId) => {
  await notificationRepository.markAllAsRead(userId);
  return true;
};
