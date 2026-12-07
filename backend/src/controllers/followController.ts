import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Report } from '../models/Report';

export async function toggleFollow(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    const userIdStr = req.user._id.toString();
    const isCurrentlyFollowing = report.followers.some((f) => f.toString() === userIdStr);

    if (isCurrentlyFollowing) {
      report.followers = report.followers.filter((f) => f.toString() !== userIdStr) as any;
      await report.save();
      res.status(200).json({
        success: true,
        isFollowing: false,
        message: 'You have unfollowed this report.',
      });
      return;
    }

    report.followers.push(req.user._id as any);
    await report.save();

    res.status(200).json({
      success: true,
      isFollowing: true,
      message: 'You are now following this report and will receive status updates.',
    });
  } catch (err) {
    next(err);
  }
}
