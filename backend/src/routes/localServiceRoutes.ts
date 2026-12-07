import { Router } from 'express';
import {
  getApprovedServices,
  createLocalService,
  updateLocalServiceStatus,
  deleteLocalService,
} from '../controllers/localServiceController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';
import { createReportLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/', getApprovedServices);
router.post('/', authenticateToken, createReportLimiter, createLocalService);
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole(['moderator', 'administrator']),
  updateLocalServiceStatus
);
router.delete('/:id', authenticateToken, deleteLocalService);

export default router;
