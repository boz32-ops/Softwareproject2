import { Schema, model, Document, Types } from 'mongoose';

export type ReportCategory =
  | 'Road Damage'
  | 'Drainage'
  | 'Garbage'
  | 'Water Supply'
  | 'Streetlights'
  | 'Electricity'
  | 'Public Safety'
  | 'Environment'
  | 'Public Facilities'
  | 'Other';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export type ReportPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface IStatusHistoryItem {
  status: ReportStatus;
  changedBy: Types.ObjectId;
  changedByName: string;
  changedByRole: string;
  note?: string;
  timestamp: Date;
}

export interface IReport extends Document {
  _id: Types.ObjectId;
  reportId: string;
  title: string;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  priority: ReportPriority;
  area: string;
  district: string;
  address: string;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  images: string[];
  author: Types.ObjectId;
  authorName: string;
  assignedDepartment?: Types.ObjectId;
  assignedOfficer?: Types.ObjectId;
  internalNotes?: string;
  upvotesCount: number;
  commentsCount: number;
  followers: Types.ObjectId[];
  flagsCount: number;
  isFlagged: boolean;
  isDemo: boolean;
  reopenRequested: boolean;
  reopenReason?: string;
  resolutionProof?: {
    images: string[];
    notes: string;
    resolvedAt: Date;
  };
  statusHistory: IStatusHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

const statusHistorySchema = new Schema<IStatusHistoryItem>(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Accepted', 'In Progress', 'Resolved', 'Rejected'],
      required: true,
    },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    changedByName: { type: String, required: true },
    changedByRole: { type: String, required: true },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const reportSchema = new Schema<IReport>(
  {
    reportId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 150 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
    category: {
      type: String,
      required: true,
      enum: [
        'Road Damage',
        'Drainage',
        'Garbage',
        'Water Supply',
        'Streetlights',
        'Electricity',
        'Public Safety',
        'Environment',
        'Public Facilities',
        'Other',
      ],
      index: true,
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Accepted', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Submitted',
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      index: true,
    },
    area: { type: String, required: true, trim: true, index: true },
    district: { type: String, default: 'Dhaka', trim: true },
    address: { type: String, required: true, trim: true },
    location: { type: geoPointSchema, default: undefined },
    images: [{ type: String }],
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorName: { type: String, required: true },
    assignedDepartment: { type: Schema.Types.ObjectId, ref: 'Department' },
    assignedOfficer: { type: Schema.Types.ObjectId, ref: 'User' },
    internalNotes: { type: String, default: '' },
    upvotesCount: { type: Number, default: 0, index: true },
    commentsCount: { type: Number, default: 0 },
    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    flagsCount: { type: Number, default: 0 },
    isFlagged: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false, index: true },
    reopenRequested: { type: Boolean, default: false },
    reopenReason: { type: String, default: '' },
    resolutionProof: {
      images: [{ type: String }],
      notes: { type: String, default: '' },
      resolvedAt: { type: Date },
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

// Add 2dsphere index for geo searches
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ area: 1, category: 1, status: 1 });
reportSchema.index({ title: 'text', description: 'text', address: 'text' });

export const Report = model<IReport>('Report', reportSchema);
