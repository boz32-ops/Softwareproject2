import { Schema, model, Document, Types } from 'mongoose';

export type NotificationType =
  | 'STATUS_CHANGE'
  | 'NEW_COMMENT'
  | 'ASSIGNMENT'
  | 'MODERATION'
  | 'SYSTEM';

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  type: NotificationType;
  title: string;
  titleBn?: string;
  message: string;
  messageBn?: string;
  reportId?: string;
  reportObjectId?: Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['STATUS_CHANGE', 'NEW_COMMENT', 'ASSIGNMENT', 'MODERATION', 'SYSTEM'],
      required: true,
    },
    title: { type: String, required: true },
    titleBn: { type: String },
    message: { type: String, required: true },
    messageBn: { type: String },
    reportId: { type: String },
    reportObjectId: { type: Schema.Types.ObjectId, ref: 'Report' },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Notification = model<INotification>('Notification', notificationSchema);
