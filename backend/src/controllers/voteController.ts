import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Vote } from '../models/Vote';
import { Report } from '../models/Report';

export async function toggleVote(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required to support a report.' });
      return;
    }

    const { id } = req.params;
    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    const existingVote = await Vote.findOne({ report: report._id, user: req.user._id });

    if (existingVote) {
      // Remove upvote
      await Vote.findByIdAndDelete(existingVote._id);
      const updatedReport = await Report.findByIdAndUpdate(
        report._id,
        { $inc: { upvotesCount: -1 } },
        { new: true }
      );
      res.status(200).json({
        success: true,
        hasUpvoted: false,
        upvotesCount: Math.max(0, updatedReport?.upvotesCount || 0),
        message: 'Vote removed.',
      });
      return;
    }

    // Add upvote
    try {
      await Vote.create({ report: report._id, user: req.user._id });
      const updatedReport = await Report.findByIdAndUpdate(
        report._id,
        { $inc: { upvotesCount: 1 } },
        { new: true }
      );
      res.status(200).json({
        success: true,
        hasUpvoted: true,
        upvotesCount: updatedReport?.upvotesCount || 1,
        message: 'Report supported successfully.',
      });
    } catch (err: any) {
      if (err.code === 11000) {
        // Race condition: already voted
        res.status(409).json({ success: false, message: 'You have already voted on this report.' });
        return;
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
}
