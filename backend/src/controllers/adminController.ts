import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Report } from '../models/Report';
import { User } from '../models/User';
import { Flag } from '../models/Flag';
import { AuditLog } from '../models/AuditLog';
import { logAuditEvent } from '../services/auditService';

export async function getAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const [
      totalReports,
      byStatus,
      byCategory,
      byPriority,
      byArea,
      totalUsers,
      totalFlags,
      resolvedReports,
    ] = await Promise.all([
      Report.countDocuments({}),
      Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Report.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Report.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Report.aggregate([{ $group: { _id: '$area', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
      User.countDocuments({}),
      Flag.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'Resolved' }),
    ]);

    const resolutionRate = totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0;

    res.status(200).json({
      success: true,
      analytics: {
        totalReports,
        totalUsers,
        pendingFlags: totalFlags,
        resolvedReports,
        resolutionRate,
        byStatus: byStatus.map((s) => ({ status: s._id, count: s.count })),
        byCategory: byCategory.map((c) => ({ category: c._id, count: c.count })),
        byPriority: byPriority.map((p) => ({ priority: p._id, count: p.count })),
        byArea: byArea.map((a) => ({ area: a._id, count: a.count })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page = '1', limit = '25' } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      AuditLog.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('actor', 'name email role')
        .lean(),
      AuditLog.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getFlaggedReports(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status = 'pending' } = req.query;
    const filter: any = {};
    if (status !== 'all') {
      filter.status = status;
    }

    const flags = await Flag.find(filter)
      .populate('report')
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, flags });
  } catch (err) {
    next(err);
  }
}

export async function moderateFlag(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { flagId } = req.params;
    const { action, resolutionNote } = req.body; // action: 'dismiss' | 'accept_and_hide'

    const flag = await Flag.findById(flagId);
    if (!flag) {
      res.status(404).json({ success: false, message: 'Flag not found.' });
      return;
    }

    flag.status = action === 'dismiss' ? 'dismissed' : 'reviewed';
    flag.reviewedBy = req.user._id;
    flag.reviewedAt = new Date();
    flag.resolutionNote = resolutionNote || '';
    await flag.save();

    if (action === 'accept_and_hide') {
      await Report.findByIdAndUpdate(flag.report, { isFlagged: true, status: 'Rejected' });
    } else if (action === 'dismiss') {
      const remainingPending = await Flag.countDocuments({ report: flag.report, status: 'pending' });
      if (remainingPending === 0) {
        await Report.findByIdAndUpdate(flag.report, { isFlagged: false });
      }
    }

    await logAuditEvent({
      actor: req.user,
      action: `MODERATE_FLAG_${action.toUpperCase()}`,
      targetType: 'Report',
      targetId: flag.report.toString(),
      details: { flagId, action, resolutionNote },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, message: 'Flag processed successfully.', flag });
  } catch (err) {
    next(err);
  }
}

export async function getUsersList(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page = '1', limit = '20', q } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (pageNum - 1) * limitNum;

    const filter: any = {};
    if (q) {
      const reg = new RegExp(String(q), 'i');
      filter.$or = [{ name: reg }, { email: reg }, { area: reg }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user || req.user.role !== 'administrator') {
      res.status(403).json({ success: false, message: 'Only administrators can update user roles.' });
      return;
    }

    const { userId } = req.params;
    const { role } = req.body;

    if (!['resident', 'moderator', 'administrator'].includes(role)) {
      res.status(400).json({ success: false, message: 'Invalid role.' });
      return;
    }

    // Prevent changing own role away from administrator to prevent lockout
    if (req.user._id.toString() === userId && role !== 'administrator') {
      res.status(400).json({ success: false, message: 'Cannot demote your own administrator account.' });
      return;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
    if (!updatedUser) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    await logAuditEvent({
      actor: req.user,
      action: 'UPDATE_USER_ROLE',
      targetType: 'User',
      targetId: userId,
      details: { newRole: role, userEmail: updatedUser.email },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, message: `User role updated to ${role}.`, user: updatedUser });
  } catch (err) {
    next(err);
  }
}

export async function exportReportsCSV(_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const reports = await Report.find({})
      .populate('assignedDepartment', 'name code')
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const csvHeaders = [
      'Report ID',
      'Title',
      'Category',
      'Status',
      'Priority',
      'Area',
      'Address',
      'Latitude',
      'Longitude',
      'Upvotes',
      'Comments',
      'Assigned Department',
      'Is Demo Data',
      'Created At',
      'Updated At',
    ].join(',');

    const csvRows = reports.map((r) => {
      const escape = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const lng = r.location?.coordinates?.[0] ?? '';
      const lat = r.location?.coordinates?.[1] ?? '';
      const dept = (r.assignedDepartment as any)?.name ?? '';

      return [
        escape(r.reportId),
        escape(r.title),
        escape(r.category),
        escape(r.status),
        escape(r.priority),
        escape(r.area),
        escape(r.address),
        escape(lat),
        escape(lng),
        r.upvotesCount || 0,
        r.commentsCount || 0,
        escape(dept),
        r.isDemo ? 'Yes' : 'No',
        escape(new Date(r.createdAt).toISOString()),
        escape(new Date(r.updatedAt).toISOString()),
      ].join(',');
    });

    const csvContent = [csvHeaders, ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=amar-elaka-reports-${Date.now()}.csv`);
    res.status(200).send('\uFEFF' + csvContent); // Add UTF-8 BOM for Excel Bengali/English support
  } catch (err) {
    next(err);
  }
}
