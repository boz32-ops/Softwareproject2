import { Request, Response, NextFunction } from 'express';
import { Advertisement } from '../models/Advertisement';
import { createAdSchema, updateAdStatusSchema } from '../validators/adValidator';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAuditEvent } from '../services/auditService';

export async function getApprovedAds(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ads = await Advertisement.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({ success: true, ads });
  } catch (err) {
    next(err);
  }
}

export async function getAllAdsForModeration(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ads = await Advertisement.find({}).sort({ createdAt: -1 }).limit(50).lean();
    res.status(200).json({ success: true, ads });
  } catch (err) {
    next(err);
  }
}

export async function createAd(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required to submit an advertisement.' });
      return;
    }

    const validated = createAdSchema.parse(req.body);

    let imageUrl = validated.imageUrl || '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const isStaff = req.user.role === 'moderator' || req.user.role === 'administrator';

    const ad = await Advertisement.create({
      title: validated.title.trim(),
      businessName: validated.businessName.trim(),
      proprietorName: validated.proprietorName?.trim() || '',
      description: validated.description?.trim() || '',
      contactPhone: validated.contactPhone.trim(),
      area: validated.area?.trim() || req.user.area || 'বজরা, উলিপুর, কুড়িগ্রাম',
      imageUrl,
      status: isStaff ? 'approved' : 'pending',
      isDemo: false,
      submittedBy: req.user._id,
      submittedByName: req.user.name,
      ...(isStaff && { reviewedBy: req.user._id, reviewedAt: new Date() }),
    });

    if (isStaff) {
      await logAuditEvent({
        actor: req.user,
        action: 'CREATE_APPROVED_AD',
        targetType: 'Advertisement',
        targetId: ad._id.toString(),
        details: { title: ad.title, businessName: ad.businessName },
        ipAddress: req.ip,
      });
    }

    res.status(201).json({
      success: true,
      message: isStaff
        ? 'Advertisement published successfully.'
        : 'Advertisement submitted and awaiting moderator review.',
      ad,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { status } = updateAdStatusSchema.parse(req.body);
    const ad = await Advertisement.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    );

    if (!ad) {
      res.status(404).json({ success: false, message: 'Advertisement not found.' });
      return;
    }

    await logAuditEvent({
      actor: req.user,
      action: 'UPDATE_AD_STATUS',
      targetType: 'Advertisement',
      targetId: ad._id.toString(),
      details: { status, title: ad.title },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, ad });
  } catch (err) {
    next(err);
  }
}

export async function deleteAd(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      res.status(404).json({ success: false, message: 'Advertisement not found.' });
      return;
    }

    const isStaff = req.user.role === 'moderator' || req.user.role === 'administrator';
    const isOwner = ad.submittedBy.toString() === req.user._id.toString();

    if (!isStaff && !isOwner) {
      res.status(403).json({ success: false, message: 'Not authorized to delete this advertisement.' });
      return;
    }

    await Advertisement.findByIdAndDelete(ad._id);

    if (isStaff) {
      await logAuditEvent({
        actor: req.user,
        action: 'DELETE_AD',
        targetType: 'Advertisement',
        targetId: ad._id.toString(),
        details: { title: ad.title },
        ipAddress: req.ip,
      });
    }

    res.status(200).json({ success: true, message: 'Advertisement deleted.' });
  } catch (err) {
    next(err);
  }
}
