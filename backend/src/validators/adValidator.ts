import { z } from 'zod';

export const createAdSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(150),
  businessName: z.string().min(2, 'Business or organization name is required').max(120),
  proprietorName: z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  contactPhone: z.string().min(6, 'Valid contact phone number is required').max(30),
  area: z.string().max(120).optional(),
  imageUrl: z.string().optional(),
});

export const updateAdStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});
