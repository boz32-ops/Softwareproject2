import { Router } from 'express';
import {
  getAnalytics,
  getAuditLogs,
  getFlaggedReports,
  moderateFlag,
  getUsersList,
  updateUserRole,
  exportReportsCSV,
} from '../controllers/adminController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Staff access (both moderators and administrators can access moderation & analytics)
router.use(authenticateToken);
router.use(requireRole(['moderator', 'administrator']));

router.get('/analytics', getAnalytics);
router.get('/audit-logs', getAuditLogs);
router.get('/flagged-reports', getFlaggedReports);
router.post('/flags/:flagId/moderate', moderateFlag);
router.get('/export-csv', exportReportsCSV);

// User management
router.get('/users', getUsersList);
router.patch('/users/:userId/role', requireRole(['administrator']), updateUserRole);

export default router;
