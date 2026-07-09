import { Sparkles, X, Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export interface AILeadData {
  id: string
  name: string
  contact: string
  email: string
  status: string
  source: string
  score: number
  date: string
}

interface AiLeadPanelProps {
  lead: AILeadData
  onClose: () => void
}

export function AiLeadPanel({ lead, onClose }: AiLeadPanelProps) {
  // Generate mock AI insights based on the lead's properties
  const isHighValue = lead.score >= 80;
  
  const aiSummary = isHighValue 
    ? `${lead.name} exhibits strong buying signals. They originated from ${lead.source} and have been highly active. Their profile matches our ideal customer persona for enterprise deals.`
    : `${lead.name} is a standard prospect from ${lead.source}. They have shown moderate engagement. Further qualification is required to determine budget and timeline.`;

  const scoreRationale = [
    { text: `Sourced from high-converting channel (${lead.source})`, positive: true },
    { text: 'Matches target demographic', positive: true },
    { text: lead.score > 50 ? 'Recent website activity detected' : 'No recent website activity', positive: lead.score > 50 },
    { text: lead.status === 'NEW' ? 'Awaiting initial contact' : 'Already in conversation', positive: lead.status !== 'NEW' },
  ]

  const handleAction = () => {
    toast.success(`Drafting email to ${lead.contact}...`)
  }

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-base)]">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-[var(--color-border-default)] bg-white shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-200">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-[14px] text-[var(--color-text-primary)]">AI Copilot</h2>
            <p className="text-[11px] text-[var(--color-text-tertiary)]">Analyzing {lead.name}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        
        {/* Profile Snapshot */}
        <div className="bg-white border border-[var(--color-border-default)] rounded-lg p-4 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-[15px] font-bold text-[var(--color-text-primary)]">{lead.name}</h3>
              <p className="text-[12px] text-[var(--color-text-secondary)]">{lead.contact} &middot; {lead.email}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">Score</span>
              <span className={cn(
                "px-2 py-0.5 rounded text-[12px] font-bold",
                lead.score >= 80 ? "bg-green-100 text-green-800" :
                lead.score >= 40 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
              )}>
                {lead.score}
              </span>
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-blue-600" />
            Executive Summary
          </h4>
          <p className="text-[13px] leading-relaxed text-[var(--color-text-primary)] bg-blue-50/50 border border-blue-100 rounded-lg p-3">
            {aiSummary}
          </p>
        </div>

        {/* Score Rationale */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">
            Score Rationale
          </h4>
          <div className="bg-white border border-[var(--color-border-default)] rounded-lg p-3 space-y-2">
            {scoreRationale.map((rationale, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[12px]">
                {rationale.positive ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <span className="text-[var(--color-text-secondary)]">{rationale.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Next Best Action */}
        <div className="space-y-2 pt-2 border-t border-[var(--color-border-default)]">
          <h4 className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">
            Recommended Action
          </h4>
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg p-4 text-white shadow-md">
            <p className="text-[13px] font-medium mb-3">
              Based on {lead.name}'s profile, a personalized outreach email is the highest probability next step.
            </p>
            <button 
              onClick={handleAction}
              className="w-full flex items-center justify-center gap-2 bg-white text-blue-700 py-2 rounded-md text-[13px] font-bold hover:bg-blue-50 transition-colors shadow-sm"
            >
              <Mail className="w-4 h-4" />
              Draft Email with AI
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
