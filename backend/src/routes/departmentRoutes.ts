import { Router } from 'express';
import { getDepartments, createDepartment } from '../controllers/departmentController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', getDepartments);
router.post('/', authenticateToken, requireRole(['administrator']), createDepartment);

export default router;
