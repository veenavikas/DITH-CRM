import { z } from 'zod'

// ─── Contact Validation ───────────────────────────────────────────────────────

export const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().optional().default(''),
  phone: z.string().optional().default('').transform((v) => v?.replace(/\D/g, '') ?? ''),
  title: z.string().max(100).optional().default(''),
  linkedIn: z.string().optional().default(''),
  source: z.string().optional().default(''),
  tags: z.array(z.string()).default([]),
  notes: z.string().optional().default(''),
  ownerId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  companyId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  leadStatus: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).default('NEW'),
})

export type ContactInput = z.infer<typeof contactSchema>

// ─── Deal Validation ──────────────────────────────────────────────────────────

export const dealSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().default('INR'),
  stage: z.enum(['LEAD', 'DISCOVERY', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).default('LEAD'),
  probability: z.coerce.number().min(0).max(100).default(0),
  closeDate: z.string().optional().nullable().or(z.literal('')).transform(v => v ? new Date(v) : null),
  notes: z.string().optional().or(z.literal('')),
  tags: z.array(z.string()).default([]),
  ownerId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  contactId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  companyId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
})

export type DealInput = z.infer<typeof dealSchema>

// ─── Company Validation ───────────────────────────────────────────────────────

export const companySchema = z.object({
  name: z.string().min(1, 'Company name is required').max(200),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  industry: z.string().optional().or(z.literal('')),
  size: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  annualRevenue: z.number().min(0).optional().nullable(),
  notes: z.string().optional().or(z.literal('')),
})

export type CompanyInput = z.infer<typeof companySchema>

// ─── Project Validation ───────────────────────────────────────────────────────

export const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200),
  description: z.string().optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).default('ACTIVE'),
  type: z.enum(['ONE_TIME', 'RETAINER', 'HOURLY']).default('ONE_TIME'),
  startDate: z.string().optional().nullable().or(z.literal('')).transform(v => v ? new Date(v) : null),
  endDate: z.string().optional().nullable().or(z.literal('')).transform(v => v ? new Date(v) : null),
  budget: z.coerce.number().min(0).optional().nullable(),
  retainerAmount: z.coerce.number().min(0).optional().nullable(),
  retainerDay: z.coerce.number().int().min(1).max(31).optional().nullable(),
  currency: z.string().default('INR'),
  ownerId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  companyId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
})

export type ProjectInput = z.infer<typeof projectSchema>

export const milestoneSchema = z.object({
  title: z.string().min(1, 'Milestone title is required').max(200),
  dueDate: z.string().optional().nullable().or(z.literal('')).transform(v => v ? new Date(v) : null),
  completed: z.boolean().default(false),
  projectId: z.string().min(1, 'Project ID is required'),
})

export type MilestoneInput = z.infer<typeof milestoneSchema>

// ─── Activity Validation ──────────────────────────────────────────────────────

export const activitySchema = z.object({
  type: z.enum(['CALL', 'EMAIL', 'MEETING', 'NOTE', 'TASK', 'DEMO']),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional().or(z.literal('')),
  dueDate: z.string().optional().nullable().or(z.literal('')).transform(v => v ? new Date(v) : null),
  contactId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  dealId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  projectId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
  ownerId: z.string().nullable().optional().or(z.literal('')).transform(v => !v ? null : v),
})

export type ActivityInput = z.infer<typeof activitySchema>

// ─── Pagination Helper ────────────────────────────────────────────────────────

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type PaginationInput = z.infer<typeof paginationSchema>
