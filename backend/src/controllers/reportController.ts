import { Request, Response, NextFunction } from 'express';
import { Report, IReport } from '../models/Report';
import { Vote } from '../models/Vote';
import { createReportSchema, updateReportStatusSchema, reopenReportSchema } from '../validators/reportValidator';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { checkPotentialDuplicates } from '../services/duplicateDetectionService';
import { notifyReportFollowersAndAuthor } from '../services/notificationService';
import { logAuditEvent } from '../services/auditService';
import crypto from 'crypto';

// Generate unique human-readable civic report ID (e.g., AE-2026-8492)
function generateReportId(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `AE-${year}-${randomNum}`;
}

export async function checkDuplicate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, title, area, latitude, longitude } = req.body;
    if (!category || !title || !area) {
      res.status(400).json({ success: false, message: 'category, title, and area are required.' });
      return;
    }

    const result = await checkPotentialDuplicates({
      category,
      title,
      area,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
    });

    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function createReport(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required to report a problem.' });
      return;
    }

    // Parse text data (can be JSON or multipart form data)
    let bodyData = req.body;
    if (typeof bodyData.latitude === 'string') bodyData.latitude = parseFloat(bodyData.latitude);
    if (typeof bodyData.longitude === 'string') bodyData.longitude = parseFloat(bodyData.longitude);

    const validated = createReportSchema.parse(bodyData);

    // Collect uploaded image paths if multipart upload was used
    const images: string[] = validated.images || [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    // Generate unique report ID
    let reportId = generateReportId();
    let collision = await Report.exists({ reportId });
    while (collision) {
      reportId = generateReportId();
      collision = await Report.exists({ reportId });
    }

    // Construct GeoJSON Point if coordinates are provided
    let locationObj: { type: 'Point'; coordinates: [number, number] } | undefined = undefined;
    if (
      typeof validated.longitude === 'number' &&
      typeof validated.latitude === 'number' &&
      !isNaN(validated.longitude) &&
      !isNaN(validated.latitude)
    ) {
      locationObj = {
        type: 'Point',
        coordinates: [validated.longitude, validated.latitude],
      };
    }

    const report = await Report.create({
      reportId,
      title: validated.title,
      description: validated.description,
      category: validated.category,
      priority: validated.priority || 'Medium',
      area: validated.area,
      district: validated.district || 'Dhaka',
      address: validated.address,
      location: locationObj,
      images,
      author: req.user._id,
      authorName: req.user.name,
      status: 'Submitted',
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: req.user._id,
          changedByName: req.user.name,
          changedByRole: req.user.role,
          note: 'Problem report submitted by resident.',
          timestamp: new Date(),
        },
      ],
      followers: [req.user._id], // Author automatically follows their own report
    });

    res.status(201).json({
      success: true,
      message: 'Problem report created successfully.',
      report,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllReports(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const {
      category,
      status,
      priority,
      area,
      q,
      page = '1',
      limit = '12',
      sort = 'newest',
      isDemo,
      hasCoordinates,
    } = req.query;

    const filter: any = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (area) filter.area = new RegExp(String(area), 'i');
    if (isDemo !== undefined) filter.isDemo = isDemo === 'true';

    if (hasCoordinates === 'true') {
      filter['location.coordinates.0'] = { $exists: true, $ne: null };
    }

    if (q) {
      const searchRegex = new RegExp(String(q), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { address: searchRegex },
        { reportId: searchRegex },
        { area: searchRegex },
      ];
    }

    let sortOptions: any = { createdAt: -1 };
    if (sort === 'oldest') sortOptions = { createdAt: 1 };
    if (sort === 'upvotes') sortOptions = { upvotesCount: -1, createdAt: -1 };
    if (sort === 'priority') {
      // Urgent -> High -> Medium -> Low
      sortOptions = { priority: 1, createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (pageNum - 1) * limitNum;

    const [reports, totalCount] = await Promise.all([
      Report.find(filter)
        .populate('assignedDepartment', 'name nameBn code')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments(filter),
    ]);

    // If user is authenticated, attach hasUpvoted flag
    let userUpvotesSet = new Set<string>();
    if (req.user) {
      const userVotes = await Vote.find({
        user: req.user._id,
        report: { $in: reports.map((r) => r._id) },
      }).lean();
      userVotes.forEach((v) => userUpvotesSet.add(v.report.toString()));
    }

    const augmentedReports = reports.map((rep) => ({
      ...rep,
      hasUpvoted: userUpvotesSet.has(rep._id.toString()),
      isAuthor: req.user ? req.user._id.toString() === rep.author.toString() : false,
      isFollowing: req.user
        ? (rep.followers || []).some((f) => f.toString() === req.user!._id.toString())
        : false,
    }));

    res.status(200).json({
      success: true,
      reports: augmentedReports,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getReportById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    // Search by ObjectId or human-readable reportId
    let query: any = { reportId: id };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query = { $or: [{ _id: id }, { reportId: id }] };
    }

    const report = await Report.findOne(query)
      .populate('author', 'name area ward')
      .populate('assignedDepartment', 'name nameBn code contactEmail contactPhone')
      .populate('assignedOfficer', 'name email role')
      .lean();

    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    let hasUpvoted = false;
    let isFollowing = false;
    let isAuthor = false;

    if (req.user) {
      const voteExists = await Vote.exists({ report: report._id, user: req.user._id });
      hasUpvoted = !!voteExists;
      isFollowing = (report.followers || []).some((f: any) => f.toString() === req.user!._id.toString());
      isAuthor = (report.author as any)?._id?.toString() === req.user._id.toString();
    }

    res.status(200).json({
      success: true,
      report: {
        ...report,
        hasUpvoted,
        isFollowing,
        isAuthor,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReportStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    const validated = updateReportStatusSchema.parse(req.body);

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    const previousStatus = report.status;
    report.status = validated.status;

    if (validated.priority) {
      report.priority = validated.priority;
    }

    if (validated.assignedDepartmentId) {
      report.assignedDepartment = validated.assignedDepartmentId as any;
    }

    if (validated.internalNotes !== undefined) {
      report.internalNotes = validated.internalNotes;
    }

    if (validated.status === 'Resolved' && validated.resolutionProofNotes) {
      report.resolutionProof = {
        notes: validated.resolutionProofNotes,
        images: validated.resolutionProofImages || [],
        resolvedAt: new Date(),
      };
    }

    // Append to status history
    report.statusHistory.push({
      status: validated.status,
      changedBy: req.user._id,
      changedByName: req.user.name,
      changedByRole: req.user.role,
      note: validated.note || `Status updated from ${previousStatus} to ${validated.status}`,
      timestamp: new Date(),
    });

    // Reset reopen request if accepted or resolved
    if (['Accepted', 'In Progress', 'Resolved'].includes(validated.status)) {
      report.reopenRequested = false;
    }

    await report.save();

    // Log admin audit action
    await logAuditEvent({
      actor: req.user,
      action: 'UPDATE_REPORT_STATUS',
      targetType: 'Report',
      targetId: report.reportId,
      details: {
        previousStatus,
        newStatus: validated.status,
        note: validated.note,
        assignedDepartmentId: validated.assignedDepartmentId,
      },
      ipAddress: req.ip,
    });

    // Notify author and followers
    await notifyReportFollowersAndAuthor(
      report.followers,
      report.author,
      req.user._id,
      {
        type: 'STATUS_CHANGE',
        title: `Report Status Updated: ${report.reportId}`,
        titleBn: `প্রতিবেদনের অবস্থা পরিবর্তিত হয়েছে: ${report.reportId}`,
        message: `Status changed to '${validated.status}'. Note: ${validated.note || 'No additional note provided.'}`,
        messageBn: `অবস্থা পরিবর্তিত হয়ে '${validated.status}' হয়েছে। মন্তব্য: ${validated.note || 'কোনো মন্তব্য নেই'}`,
        reportId: report.reportId,
        reportObjectId: report._id,
      }
    );

    res.status(200).json({
      success: true,
      message: `Report status updated to ${validated.status}.`,
      report,
    });
  } catch (err) {
    next(err);
  }
}

export async function requestReopen(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    const { reason } = reopenReportSchema.parse(req.body);

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    // Only the author can request reopen if report was Resolved or Rejected
    if (report.author.toString() !== req.user._id.toString() && req.user.role === 'resident') {
      res.status(403).json({ success: false, message: 'Only the report author can request to reopen.' });
      return;
    }

    if (!['Resolved', 'Rejected'].includes(report.status)) {
      res.status(400).json({ success: false, message: 'Can only request reopen for resolved or rejected reports.' });
      return;
    }

    report.reopenRequested = true;
    report.reopenReason = reason;

    report.statusHistory.push({
      status: report.status,
      changedBy: req.user._id,
      changedByName: req.user.name,
      changedByRole: req.user.role,
      note: `Resident requested issue reopen: ${reason}`,
      timestamp: new Date(),
    });

    await report.save();

    await logAuditEvent({
      actor: req.user,
      action: 'REQUEST_REOPEN',
      targetType: 'Report',
      targetId: report.reportId,
      details: { reason },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Reopen request submitted for review.',
      report,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHomeSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [total, unresolved, resolved, urgent, categoryStats, recentReports, trendingReports] =
      await Promise.all([
        Report.countDocuments({}),
        Report.countDocuments({ status: { $in: ['Submitted', 'Under Review', 'Accepted', 'In Progress'] } }),
        Report.countDocuments({ status: 'Resolved' }),
        Report.countDocuments({ priority: 'Urgent', status: { $ne: 'Resolved' } }),
        Report.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Report.find({})
          .sort({ createdAt: -1 })
          .limit(6)
          .select('reportId title category status priority area address upvotesCount createdAt images isDemo')
          .lean(),
        Report.find({ status: { $ne: 'Resolved' } })
          .sort({ upvotesCount: -1, createdAt: -1 })
          .limit(6)
          .select('reportId title category status priority area address upvotesCount commentsCount createdAt images isDemo')
          .lean(),
      ]);

    res.status(200).json({
      success: true,
      summary: {
        total,
        unresolved,
        resolved,
        urgent,
        categories: categoryStats.map((c) => ({ category: c._id, count: c.count })),
      },
      recentReports,
      trendingReports,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyReports(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const reports = await Report.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .populate('assignedDepartment', 'name nameBn code')
      .lean();

    res.status(200).json({ success: true, reports });
  } catch (err) {
    next(err);
  }
}

export async function getMyFollowedReports(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const reports = await Report.find({ followers: req.user._id })
      .sort({ updatedAt: -1 })
      .populate('assignedDepartment', 'name nameBn code')
      .lean();

    res.status(200).json({ success: true, reports });
  } catch (err) {
    next(err);
  }
}
