import { Schema, model, Document, Types } from 'mongoose';

export interface IVote extends Document {
  _id: Types.ObjectId;
  report: Types.ObjectId;
  user: Types.ObjectId;
  createdAt: Date;
}

const voteSchema = new Schema<IVote>(
  {
    report: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Compound unique index prevents double voting at the database level
voteSchema.index({ report: 1, user: 1 }, { unique: true });

export const Vote = model<IVote>('Vote', voteSchema);
