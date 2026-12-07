import { Request, Response, NextFunction } from 'express';
import { Department } from '../models/Department';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAuditEvent } from '../services/auditService';

export async function getDepartments(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const departments = await Department.find({ isActive: true }).sort({ name: 1 }).lean();
    res.status(200).json({ success: true, departments });
  } catch (err) {
    next(err);
  }
}

export async function createDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, nameBn, code, description, contactEmail, contactPhone, responsibleCategories, responsibleAreas } = req.body;

    if (!name || !nameBn || !code || !contactEmail) {
      res.status(400).json({ success: false, message: 'Name, NameBn, Code, and Contact Email are required.' });
      return;
    }

    const dept = await Department.create({
      name,
      nameBn,
      code,
      description,
      contactEmail,
      contactPhone,
      responsibleCategories: responsibleCategories || [],
      responsibleAreas: responsibleAreas || [],
      isActive: true,
    });

    if (req.user) {
      await logAuditEvent({
        actor: req.user,
        action: 'CREATE_DEPARTMENT',
        targetType: 'Department',
        targetId: dept.code,
        details: { name: dept.name, code: dept.code },
        ipAddress: req.ip,
      });
    }

    res.status(201).json({ success: true, department: dept });
  } catch (err) {
    next(err);
  }
}
