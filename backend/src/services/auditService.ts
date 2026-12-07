import { AuditLog } from '../models/AuditLog';
import { IUser } from '../models/User';

interface RecordAuditOptions {
  actor: IUser;
  action: string;
  targetType: 'Report' | 'User' | 'Comment' | 'Department' | 'Advertisement' | 'LocalService' | 'System';
  targetId: string;
  details?: Record<string, any>;
  ipAddress?: string;
}

export async function logAuditEvent(opts: RecordAuditOptions) {
  try {
    return await AuditLog.create({
      actor: opts.actor._id,
      actorName: opts.actor.name,
      actorRole: opts.actor.role,
      action: opts.action,
      targetType: opts.targetType,
      targetId: opts.targetId,
      details: opts.details || {},
      ipAddress: opts.ipAddress || '',
    });
  } catch (err) {
    console.error('Failed to log audit event:', err);
    return null;
  }
}
