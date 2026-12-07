import { z } from 'zod';
import { LOCAL_SERVICE_CATEGORIES } from '../models/LocalService';

export const createLocalServiceSchema = z.object({
  categoryId: z.enum(LOCAL_SERVICE_CATEGORIES),
  name: z.string().min(2, 'Name must be at least 2 characters').max(140),
  contactPerson: z.string().max(100).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().min(2, 'Address or area is required').max(200),
  description: z.string().max(800).optional(),
});

export const updateLocalServiceStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});
