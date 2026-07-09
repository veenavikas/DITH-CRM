// ─── Core CRM Types ──────────────────────────────────────────────────────────

export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER'

export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST'

export type DealStage =
  | 'LEAD'
  | 'DISCOVERY'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'CLOSED_WON'
  | 'CLOSED_LOST'

export type ProjectStatus = 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED'
export type ProjectType = 'ONE_TIME' | 'RETAINER' | 'HOURLY'
export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'TASK' | 'DEMO'

// ─── Entity Types ────────────────────────────────────────────────────────────

export interface UserSummary {
  id: string
  name: string | null
  email: string
  image: string | null
}

export interface CompanySummary {
  id: string
  name: string
  logo: string | null
}

export interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  title: string | null
  linkedIn: string | null
  avatar: string | null
  tags: string[]
  notes: string | null
  leadScore: number | null
  leadStatus: LeadStatus
  source: string | null
  ownerId: string | null
  companyId: string | null
  createdAt: string
  updatedAt: string
  owner?: UserSummary | null
  company?: CompanySummary | null
  _count?: { deals: number; activities: number }
}

export interface Deal {
  id: string
  title: string
  value: number
  currency: string
  stage: DealStage
  probability: number
  closeDate: string | null
  notes: string | null
  tags: string[]
  ownerId: string | null
  contactId: string | null
  companyId: string | null
  projectId: string | null
  createdAt: string
  updatedAt: string
  owner?: UserSummary | null
  contact?: { id: string; firstName: string; lastName: string } | null
  company?: CompanySummary | null
}

export interface Company {
  id: string
  name: string
  website: string | null
  industry: string | null
  size: string | null
  country: string | null
  city: string | null
  logo: string | null
  annualRevenue: number | null
  notes: string | null
  createdAt: string
  updatedAt: string
  _count?: { contacts: number; deals: number; projects: number }
  contacts?: Contact[]
  deals?: Deal[]
  projects?: Project[]
}

export interface Activity {
  id: string
  type: ActivityType
  title: string
  description: string | null
  dueDate: string | null
  completedAt: string | null
  outcome: string | null
  ownerId: string | null
  contactId: string | null
  dealId: string | null
  projectId: string | null
  companyId: string | null
  createdAt: string
  updatedAt: string
  owner?: UserSummary | null
  contact?: { id: string; firstName: string; lastName: string } | null
  deal?: { id: string; title: string } | null
  project?: { id: string; name: string } | null
  company?: { id: string; name: string } | null
}

export interface Project {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  type: ProjectType
  startDate: string | null
  endDate: string | null
  budget: number | null
  retainerAmount: number | null
  retainerDay: number | null
  currency: string
  ownerId: string | null
  companyId: string | null
  createdAt: string
  updatedAt: string
  owner?: UserSummary | null
  company?: CompanySummary | null
  milestones?: Milestone[]
  activities?: Activity[]
  deals?: { id: string; title: string; value: number; currency: string; stage: string }[]
}

export interface Milestone {
  id: string
  title: string
  dueDate: string | null
  completed: boolean
  projectId: string
  createdAt: string
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true
  data: T
  message?: string
}

export interface ApiError {
  success: false
  error: string
  code: string
  details?: unknown
}

export interface ApiPaginated<T> {
  success: true
  data: T[]
  meta: {
    total: number
    page: number
    perPage: number
    totalPages: number
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError
export type PaginatedResponse<T> = ApiPaginated<T> | ApiError

// ─── Form Types ───────────────────────────────────────────────────────────────

export interface ContactFormData {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  title?: string
  companyId?: string | null
  linkedIn?: string
  source?: string
  tags?: string[]
  notes?: string
  ownerId?: string | null
  leadStatus?: LeadStatus
}

export type ContactInput = ContactFormData

export interface DealInput {
  title: string
  value?: number
  currency?: string
  stage?: DealStage
  probability?: number
  closeDate?: string | Date | null
  notes?: string
  tags?: string[]
  ownerId?: string | null
  contactId?: string | null
  companyId?: string | null
}

export interface CompanyInput {
  name: string
  website?: string
  industry?: string
  size?: string
  country?: string
  city?: string
  annualRevenue?: number | null
  notes?: string
}

export interface ProjectInput {
  name: string
  description?: string
  status?: ProjectStatus
  type?: ProjectType
  startDate?: string | Date | null
  endDate?: string | Date | null
  budget?: number | null
  retainerAmount?: number | null
  retainerDay?: number | null
  currency?: string
  ownerId?: string | null
  companyId?: string | null
}

export interface MilestoneInput {
  title: string
  dueDate?: string | Date | null
  completed?: boolean
  projectId: string
}

