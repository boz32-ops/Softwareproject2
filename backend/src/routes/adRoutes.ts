import { Router } from 'express';
import {
  getApprovedAds,
  getAllAdsForModeration,
  createAd,
  updateAdStatus,
  deleteAd,
} from '../controllers/adController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';
import { uploadImages } from '../middleware/uploadMiddleware';
import { createReportLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public approved advertisements
router.get('/', getApprovedAds);

// Staff moderation listing
router.get(
  '/manage',
  authenticateToken,
  requireRole(['moderator', 'administrator']),
  getAllAdsForModeration
);

// Submit new advertisement (with optional single poster image)
router.post(
  '/',
  authenticateToken,
  createReportLimiter,
  uploadImages.single('image'),
  createAd
);

// Approve or reject advertisement (Moderators & Administrators only)
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole(['moderator', 'administrator']),
  updateAdStatus
);

// Delete advertisement (owner or staff)
router.delete('/:id', authenticateToken, deleteAd);

export default router;
