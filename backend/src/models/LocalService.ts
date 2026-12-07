import { Schema, model, Document, Types } from 'mongoose';

export type LocalServiceStatus = 'pending' | 'approved' | 'rejected';

export const LOCAL_SERVICE_CATEGORIES = [
  'emergency',
  'volunteer',
  'govt-office',
  'health',
  'pharmacy',
  'education',
  'tutor',
  'market',
  'trade',
  'transport',
  'agriculture',
  'hotel',
  'religious',
  'sports',
  'salon',
  'computer',
  'jobs',
  'others',
] as const;

export type LocalServiceCategoryId = (typeof LOCAL_SERVICE_CATEGORIES)[number];

export interface ILocalService extends Document {
  _id: Types.ObjectId;
  categoryId: LocalServiceCategoryId;
  name: string;
  contactPerson?: string;
  phone?: string;
  address: string;
  description?: string;
  status: LocalServiceStatus;
  submittedBy: Types.ObjectId;
  submittedByName: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const localServiceSchema = new Schema<ILocalService>(
  {
    categoryId: {
      type: String,
      enum: LOCAL_SERVICE_CATEGORIES,
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 140 },
    contactPerson: { type: String, trim: true, maxlength: 100, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    address: { type: String, required: true, trim: true, minlength: 2, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 800, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    submittedByName: { type: String, required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const LocalService = model<ILocalService>('LocalService', localServiceSchema);
