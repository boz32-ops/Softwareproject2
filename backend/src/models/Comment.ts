import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  _id: Types.ObjectId;
  report: Types.ObjectId;
  author: Types.ObjectId;
  authorName: string;
  authorRole: string;
  content: string;
  isOfficial: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    report: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, default: 'resident' },
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    isOfficial: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Comment = model<IComment>('Comment', commentSchema);
