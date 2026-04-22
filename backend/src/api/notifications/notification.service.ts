import { prisma } from '../../config/prisma';
import { NotificationType } from '@prisma/client';

export const createNotification = async (
  userId: string,
  data: { type: NotificationType; title: string; message: string; link?: string; payload?: any },
) => {
  return prisma.notification.create({
    data: {
      userId,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
      data: data.payload,
    },
  });
};

export const getNotifications = async (userId: string) => {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
};

export const markAsRead = async (id: string, userId: string) => {
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
};

export const deleteNotification = async (id: string, userId: string) => {
  return prisma.notification.deleteMany({
    where: { id, userId },
  });
};
