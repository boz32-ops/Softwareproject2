import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Comment } from '../models/Comment';
import { Report } from '../models/Report';
import { createCommentSchema } from '../validators/reportValidator';
import { notifyReportFollowersAndAuthor } from '../services/notificationService';

export async function addComment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required to post a comment.' });
      return;
    }

    const { id } = req.params;
    const { content } = createCommentSchema.parse(req.body);

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    const isOfficial = ['administrator', 'moderator'].includes(req.user.role);

    const comment = await Comment.create({
      report: report._id,
      author: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role,
      content,
      isOfficial,
    });

    // Update comments count and auto-follow
    await Report.findByIdAndUpdate(report._id, {
      $inc: { commentsCount: 1 },
      $addToSet: { followers: req.user._id },
    });

    // Notify author and other followers
    await notifyReportFollowersAndAuthor(
      report.followers,
      report.author,
      req.user._id,
      {
        type: 'NEW_COMMENT',
        title: `New Comment on ${report.reportId}`,
        titleBn: `${report.reportId} প্রতিবেদনে নতুন মন্তব্য`,
        message: `${req.user.name}: "${content.slice(0, 70)}${content.length > 70 ? '...' : ''}"`,
        messageBn: `${req.user.name}: "${content.slice(0, 70)}${content.length > 70 ? '...' : ''}"`,
        reportId: report.reportId,
        reportObjectId: report._id,
      }
    );

    res.status(201).json({
      success: true,
      message: 'Comment posted successfully.',
      comment,
    });
  } catch (err) {
    next(err);
  }
}

export async function getComments(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const comments = await Comment.find({ report: id })
      .sort({ createdAt: 1 })
      .populate('author', 'name role area')
      .lean();

    res.status(200).json({ success: true, comments });
  } catch (err) {
    next(err);
  }
}

export async function deleteComment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) {
      res.status(404).json({ success: false, message: 'Comment not found.' });
      return;
    }

    // Only author or admin/moderator can delete
    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isStaff = ['administrator', 'moderator'].includes(req.user.role);

    if (!isAuthor && !isStaff) {
      res.status(403).json({ success: false, message: 'You are not authorized to delete this comment.' });
      return;
    }

    await Comment.findByIdAndDelete(comment._id);
    await Report.findByIdAndUpdate(comment.report, { $inc: { commentsCount: -1 } });

    res.status(200).json({ success: true, message: 'Comment deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
