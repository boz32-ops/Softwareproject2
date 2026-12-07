import { Schema, model, Document, Types } from 'mongoose';

export type FlagReason = 'spam' | 'offensive' | 'inaccurate' | 'duplicate' | 'other';
export type FlagStatus = 'pending' | 'reviewed' | 'dismissed';

export interface IFlag extends Document {
  _id: Types.ObjectId;
  report: Types.ObjectId;
  reportedBy: Types.ObjectId;
  reporterName: string;
  reason: FlagReason;
  notes?: string;
  status: FlagStatus;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  resolutionNote?: string;
  createdAt: Date;
}

const flagSchema = new Schema<IFlag>(
  {
    report: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reporterName: { type: String, required: true },
    reason: {
      type: String,
      enum: ['spam', 'offensive', 'inaccurate', 'duplicate', 'other'],
      required: true,
    },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed'],
      default: 'pending',
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevent duplicate flag by same user on same report
flagSchema.index({ report: 1, reportedBy: 1 }, { unique: true });

export const Flag = model<IFlag>('Flag', flagSchema);
