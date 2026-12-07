import { Schema, model, Document, Types } from 'mongoose';

export type AdStatus = 'pending' | 'approved' | 'rejected';

export interface IAdvertisement extends Document {
  _id: Types.ObjectId;
  title: string;
  businessName: string;
  proprietorName?: string;
  description?: string;
  contactPhone: string;
  area: string;
  imageUrl?: string;
  status: AdStatus;
  isDemo: boolean;
  submittedBy: Types.ObjectId;
  submittedByName: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const advertisementSchema = new Schema<IAdvertisement>(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
    businessName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    proprietorName: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    contactPhone: { type: String, required: true, trim: true, minlength: 6, maxlength: 30 },
    area: { type: String, trim: true, default: 'বজরা, উলিপুর, কুড়িগ্রাম' },
    imageUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isDemo: { type: Boolean, default: false },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    submittedByName: { type: String, required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const Advertisement = model<IAdvertisement>('Advertisement', advertisementSchema);
