// App-wide constants for DITHub CRM

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  WON: 'Won',
  LOST: 'Lost',
}

export const DEAL_STAGE_LABELS: Record<string, string> = {
  LEAD: 'Lead',
  DISCOVERY: 'Discovery',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
}

export const DEAL_STAGE_COLORS: Record<string, string> = {
  LEAD: 'bg-purple-100 text-purple-700',
  DISCOVERY: 'bg-blue-100 text-blue-700',
  PROPOSAL: 'bg-amber-100 text-amber-700',
  NEGOTIATION: 'bg-red-100 text-red-700',
  CLOSED_WON: 'bg-green-100 text-green-700',
  CLOSED_LOST: 'bg-gray-100 text-gray-700',
}

export const LEAD_STATUS_COLORS: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  CONTACTED: 'bg-indigo-100 text-indigo-700',
  QUALIFIED: 'bg-cyan-100 text-cyan-700',
  PROPOSAL: 'bg-amber-100 text-amber-700',
  NEGOTIATION: 'bg-orange-100 text-orange-700',
  WON: 'bg-green-100 text-green-700',
  LOST: 'bg-red-100 text-red-700',
}

export const ACTIVITY_TYPE_ICONS: Record<string, string> = {
  CALL: '📞',
  EMAIL: '✉️',
  MEETING: '🤝',
  NOTE: '📝',
  TASK: '✅',
  DEMO: '🖥️',
}

export const ACTIVITY_TYPE_LABELS: Record<string, string> = {
  CALL: 'Call',
  EMAIL: 'Email',
  MEETING: 'Meeting',
  NOTE: 'Note',
  TASK: 'Task',
  DEMO: 'Demo',
}

export const PROJECT_STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  ON_HOLD: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

export const PROJECT_TYPE_LABELS: Record<string, string> = {
  ONE_TIME: 'One-time',
  RETAINER: 'Retainer',
  HOURLY: 'Hourly',
}

export const DEFAULT_PAGE_SIZE = 25
export const AI_CACHE_HOURS = 24
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60 // 30 days

export const DEAL_PROBABILITY: Record<string, number> = {
  LEAD: 10,
  DISCOVERY: 25,
  PROPOSAL: 50,
  NEGOTIATION: 75,
  CLOSED_WON: 100,
  CLOSED_LOST: 0,
}
