import { z } from 'zod';

export const createReportSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().min(10, 'Description must be at least 10 characters').max(3000),
  category: z.enum([
    'Road Damage',
    'Drainage',
    'Garbage',
    'Water Supply',
    'Streetlights',
    'Electricity',
    'Public Safety',
    'Environment',
    'Public Facilities',
    'Other',
  ]),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium').optional(),
  area: z.string().min(2, 'Area must be at least 2 characters'),
  district: z.string().default('Dhaka').optional(),
  address: z.string().min(3, 'Address must be at least 3 characters'),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  images: z.array(z.string()).optional(),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(['Submitted', 'Under Review', 'Accepted', 'In Progress', 'Resolved', 'Rejected']),
  note: z.string().max(500).optional(),
  assignedDepartmentId: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  internalNotes: z.string().max(1000).optional(),
  resolutionProofNotes: z.string().optional(),
  resolutionProofImages: z.array(z.string()).optional(),
});

export const reopenReportSchema = z.object({
  reason: z.string().min(10, 'Reopen explanation must be at least 10 characters').max(1000),
});

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000),
});

export const flagReportSchema = z.object({
  reason: z.enum(['spam', 'offensive', 'inaccurate', 'duplicate', 'other']),
  notes: z.string().max(500).optional(),
});
