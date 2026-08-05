'use client'

import { useState, useEffect } from 'react'
import { Sparkles, X, CheckCircle, ShieldAlert, Award, ArrowUpRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Factor {
  label: string
  points: number
  max: number
}

interface ScoreCategory {
  score: number
  max: number
  factors: Factor[]
}

interface ScoreData {
  score: number
  breakdown: {
    profile: ScoreCategory
    deals: ScoreCategory
    activities: ScoreCategory
    recency: ScoreCategory
  }
  recommendation: string
}

interface ModalProps {
  contactId: string
  contactName: string
  onClose: () => void
}

export function LeadScoreExplanationModal({ contactId, contactName, onClose }: ModalProps) {
  const [data, setData] = useState<ScoreData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadScore() {
      try {
        const res = await fetch(`/api/contacts/${contactId}/ai-score`)
        const json = await res.json()
        if (json.success) {
          setData(json.data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setIsLoading(false)
      }
    }
    loadScore()
  }, [contactId])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2 text-blue-200 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-300" /> AI Lead Scoring Intelligence
          </div>
          <h2 className="text-xl font-bold">{contactName}</h2>
          
          {data && (
            <div className="mt-4 flex items-end justify-between bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div>
                <p className="text-xs text-blue-100">Calculated Engagement Score</p>
                <p className="text-3xl font-extrabold mt-0.5">{data.score}<span className="text-lg font-normal text-blue-200">/100</span></p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold shadow-sm",
                data.score >= 75 ? "bg-green-400 text-green-950" :
                data.score >= 40 ? "bg-amber-300 text-amber-950" : "bg-red-300 text-red-950"
              )}>
                {data.score >= 75 ? '🔥 High Intent' : data.score >= 40 ? '📈 Warm Lead' : '🧊 Cold Lead'}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mb-3 text-blue-600" />
              <p className="text-xs font-medium">Analyzing contact profile & timeline signals...</p>
            </div>
          ) : data ? (
            <>
              {/* AI Recommendation Banner */}
              <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-xl text-xs text-blue-950 flex items-start gap-2.5 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold block text-blue-900 mb-0.5">AI Next Best Action</span>
                  {data.recommendation}
                </div>
              </div>

              {/* Breakdown Categories */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                  Score Breakdown Factors
                </h4>

                {/* 1. Profile completeness */}
                <CategoryRow
                  title="Profile Completeness"
                  score={data.breakdown.profile.score}
                  max={25}
                  factors={data.breakdown.profile.factors}
                />

                {/* 2. Deal Pipeline */}
                <CategoryRow
                  title="Deal Pipeline & Value"
                  score={data.breakdown.deals.score}
                  max={35}
                  factors={data.breakdown.deals.factors}
                />

                {/* 3. Interactions */}
                <CategoryRow
                  title="Activity & Touchpoints"
                  score={data.breakdown.activities.score}
                  max={25}
                  factors={data.breakdown.activities.factors}
                />

                {/* 4. Recency */}
                <CategoryRow
                  title="Interaction Recency"
                  score={data.breakdown.recency.score}
                  max={15}
                  factors={data.breakdown.recency.factors}
                />
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500 text-center py-6">Could not load lead score explanation.</p>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[var(--color-bg-base)] border-t border-[var(--color-border-default)] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[var(--color-brand-primary)] text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors"
          >
            Close Breakdown
          </button>
        </div>
      </div>
    </div>
  )
}

function CategoryRow({ title, score, max, factors }: { title: string; score: number; max: number; factors: Factor[] }) {
  const percent = Math.round((score / max) * 100)
  return (
    <div className="border border-[var(--color-border-default)] rounded-xl p-3.5 bg-[var(--color-bg-surface)]">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-semibold text-[var(--color-text-primary)]">{title}</span>
        <span className="font-bold text-[var(--color-brand-accent)]">{score} / {max} pts</span>
      </div>
      <div className="h-1.5 bg-[var(--color-bg-subtle)] rounded-full overflow-hidden mb-3">
        <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${percent}%` }} />
      </div>
      <div className="space-y-1.5">
        {factors.map((f, idx) => (
          <div key={idx} className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)]">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3 h-3 text-green-500 shrink-0" />
              {f.label}
            </span>
            <span className="font-medium text-slate-600">+{f.points}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
