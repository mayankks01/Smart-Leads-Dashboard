import { z } from 'zod';

export const leadStatusValues = ['New', 'Contacted', 'Qualified', 'Lost'] as const;
export const leadSourceValues = ['Website', 'Instagram', 'Referral'] as const;

export const leadCreateSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  status: z.enum(leadStatusValues).default('New'),
  source: z.enum(leadSourceValues).default('Website'),
});

export const leadUpdateSchema = leadCreateSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'At least one field is required',
});

export const leadIdSchema = z.object({
  id: z.string().min(1, 'Lead id is required'),
});

export const listLeadQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  status: z.enum(leadStatusValues).optional(),
  source: z.enum(leadSourceValues).optional(),
  search: z.string().trim().optional(),
  sort: z.enum(['latest', 'oldest']).default('latest'),
});
