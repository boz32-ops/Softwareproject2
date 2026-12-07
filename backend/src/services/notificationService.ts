import { Notification, NotificationType } from '../models/Notification';
import { Types } from 'mongoose';

interface CreateNotificationOptions {
  recipient: Types.ObjectId | string;
  type: NotificationType;
  title: string;
  titleBn?: string;
  message: string;
  messageBn?: string;
  reportId?: string;
  reportObjectId?: Types.ObjectId | string;
}

export async function createNotification(opts: CreateNotificationOptions) {
  try {
    return await Notification.create({
      recipient: opts.recipient,
      type: opts.type,
      title: opts.title,
      titleBn: opts.titleBn,
      message: opts.message,
      messageBn: opts.messageBn,
      reportId: opts.reportId,
      reportObjectId: opts.reportObjectId,
      isRead: false,
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
}

export async function notifyReportFollowersAndAuthor(
  followers: (Types.ObjectId | string)[],
  authorId: Types.ObjectId | string,
  excludedUserId: Types.ObjectId | string,
  notificationData: {
    type: NotificationType;
    title: string;
    titleBn: string;
    message: string;
    messageBn: string;
    reportId: string;
    reportObjectId: Types.ObjectId | string;
  }
) {
  try {
    // Collect unique recipients excluding the user who triggered the action
    const recipientSet = new Set<string>();
    followers.forEach((f) => recipientSet.add(f.toString()));
    recipientSet.add(authorId.toString());
    recipientSet.delete(excludedUserId.toString());

    const notificationsToCreate = Array.from(recipientSet).map((recipientId) => ({
      recipient: new Types.ObjectId(recipientId),
      type: notificationData.type,
      title: notificationData.title,
      titleBn: notificationData.titleBn,
      message: notificationData.message,
      messageBn: notificationData.messageBn,
      reportId: notificationData.reportId,
      reportObjectId: notificationData.reportObjectId,
      isRead: false,
    }));

    if (notificationsToCreate.length > 0) {
      await Notification.insertMany(notificationsToCreate);
    }
  } catch (err) {
    console.error('Failed to broadcast notifications:', err);
  }
}
