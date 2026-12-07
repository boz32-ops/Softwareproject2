import { Router } from 'express';
import {
  createReport,
  getAllReports,
  getReportById,
  updateReportStatus,
  requestReopen,
  getHomeSummary,
  getMyReports,
  getMyFollowedReports,
  checkDuplicate,
} from '../controllers/reportController';
import { toggleVote } from '../controllers/voteController';
import { toggleFollow } from '../controllers/followController';
import { flagReport } from '../controllers/flagController';
import { addComment, getComments, deleteComment } from '../controllers/commentController';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/authMiddleware';
import { uploadImages } from '../middleware/uploadMiddleware';
import { createReportLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public / Summary
router.get('/home-summary', getHomeSummary);
router.post('/check-duplicate', checkDuplicate);

// User specific reports
router.get('/my-reports', authenticateToken, getMyReports);
router.get('/my-followed', authenticateToken, getMyFollowedReports);

// General reports list & detail
router.get('/', optionalAuth, getAllReports);
router.get('/:id', optionalAuth, getReportById);

// Create report with image upload
router.post(
  '/',
  authenticateToken,
  createReportLimiter,
  uploadImages.array('images', 4),
  createReport
);

// Community interaction
router.post('/:id/vote', authenticateToken, toggleVote);
router.post('/:id/follow', authenticateToken, toggleFollow);
router.post('/:id/flag', authenticateToken, flagReport);

// Comments
router.get('/:id/comments', optionalAuth, getComments);
router.post('/:id/comments', authenticateToken, addComment);
router.delete('/comments/:commentId', authenticateToken, deleteComment);

// Resident action
router.post('/:id/reopen', authenticateToken, requestReopen);

// Official Status change (Moderators & Administrators only)
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole(['moderator', 'administrator']),
  updateReportStatus
);

export default router;
