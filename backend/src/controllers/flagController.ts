import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Flag } from '../models/Flag';
import { Report } from '../models/Report';
import { flagReportSchema } from '../validators/reportValidator';
import { logAuditEvent } from '../services/auditService';

export async function flagReport(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    const { reason, notes } = flagReportSchema.parse(req.body);

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    const existingFlag = await Flag.findOne({ report: report._id, reportedBy: req.user._id });
    if (existingFlag) {
      res.status(409).json({ success: false, message: 'You have already flagged this report.' });
      return;
    }

    const flag = await Flag.create({
      report: report._id,
      reportedBy: req.user._id,
      reporterName: req.user.name,
      reason,
      notes: notes || '',
      status: 'pending',
    });

    // Increment flags count
    const updatedReport = await Report.findByIdAndUpdate(
      report._id,
      {
        $inc: { flagsCount: 1 },
        $set: { isFlagged: true },
      },
      { new: true }
    );

    await logAuditEvent({
      actor: req.user,
      action: 'FLAG_REPORT',
      targetType: 'Report',
      targetId: report.reportId,
      details: { reason, notes, flagId: flag._id },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Report flagged for moderator review. Thank you for keeping our community safe.',
      flag,
    });
  } catch (err: any) {
    if (err.code === 11000) {
      res.status(409).json({ success: false, message: 'You have already flagged this report.' });
      return;
    }
    next(err);
  }
}
