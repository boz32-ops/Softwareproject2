import { Request, Response, NextFunction } from 'express';
import { LocalService } from '../models/LocalService';
import {
  createLocalServiceSchema,
  updateLocalServiceStatusSchema,
} from '../validators/localServiceValidator';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAuditEvent } from '../services/auditService';

export async function getApprovedServices(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, any> = { status: 'approved' };
    if (typeof req.query.categoryId === 'string' && req.query.categoryId.trim()) {
      filter.categoryId = req.query.categoryId.trim();
    }

    const services = await LocalService.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json({ success: true, services });
  } catch (err) {
    next(err);
  }
}

export async function createLocalService(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required to add local service info.' });
      return;
    }

    const validated = createLocalServiceSchema.parse(req.body);
    const isStaff = req.user.role === 'moderator' || req.user.role === 'administrator';

    const service = await LocalService.create({
      categoryId: validated.categoryId,
      name: validated.name.trim(),
      contactPerson: validated.contactPerson?.trim() || '',
      phone: validated.phone?.trim() || '',
      address: validated.address.trim(),
      description: validated.description?.trim() || '',
      status: isStaff ? 'approved' : 'pending',
      submittedBy: req.user._id,
      submittedByName: req.user.name,
      ...(isStaff && { reviewedBy: req.user._id, reviewedAt: new Date() }),
    });

    if (isStaff) {
      await logAuditEvent({
        actor: req.user,
        action: 'CREATE_LOCAL_SERVICE',
        targetType: 'LocalService',
        targetId: service._id.toString(),
        details: { categoryId: service.categoryId, name: service.name },
        ipAddress: req.ip,
      });
    }

    res.status(201).json({
      success: true,
      message: isStaff
        ? 'Local service entry published.'
        : 'Local service entry submitted for moderator review.',
      service,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLocalServiceStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { status } = updateLocalServiceStatusSchema.parse(req.body);
    const service = await LocalService.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    );

    if (!service) {
      res.status(404).json({ success: false, message: 'Local service entry not found.' });
      return;
    }

    await logAuditEvent({
      actor: req.user,
      action: 'UPDATE_LOCAL_SERVICE_STATUS',
      targetType: 'LocalService',
      targetId: service._id.toString(),
      details: { status, name: service.name },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, service });
  } catch (err) {
    next(err);
  }
}

export async function deleteLocalService(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const service = await LocalService.findById(req.params.id);
    if (!service) {
      res.status(404).json({ success: false, message: 'Local service entry not found.' });
      return;
    }

    const isStaff = req.user.role === 'moderator' || req.user.role === 'administrator';
    const isOwner = service.submittedBy.toString() === req.user._id.toString();

    if (!isStaff && !isOwner) {
      res.status(403).json({ success: false, message: 'Not authorized to delete this entry.' });
      return;
    }

    await LocalService.findByIdAndDelete(service._id);
    res.status(200).json({ success: true, message: 'Entry deleted.' });
  } catch (err) {
    next(err);
  }
}
