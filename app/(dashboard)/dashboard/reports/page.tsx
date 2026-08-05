'use client'

import { useState, useEffect } from 'react'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import {
  TrendingUp, DollarSign, Target, BarChart3, Sliders,
  PieChart as PieIcon, ArrowUpRight, CheckCircle2, Shield
} from 'lucide-react'
import { DEAL_STAGE_LABELS, DEAL_STAGE_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface ForecastData {
  totalDeals: number
  totalPipelineValue: number
  totalWeightedForecast: number
  closedWonValue: number
  commitValue: number
  bestCaseValue: number
  stageBreakdown: Record<string, { count: number; value: number; weighted: number }>
}

export default function ReportsPage() {
  const [data, setData] = useState<ForecastData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [customProbabilities, setCustomProbabilities] = useState<Record<string, number>>({
    LEAD: 10,
    DISCOVERY: 25,
    PROPOSAL: 50,
    NEGOTIATION: 75,
  })

  useEffect(() => {
    async function loadForecast() {
      try {
        const res = await fetch('/api/reports/forecast')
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
    loadForecast()
  }, [])

  if (isLoading) return <PageLoader />

  if (!data) {
    return (
      <div className="text-center py-16 text-slate-500">
        <p>Could not load forecast data.</p>
      </div>
    )
  }

  // Calculate dynamic simulator forecast based on user-adjusted sliders
  const simulatedForecast = Object.entries(data.stageBreakdown).reduce((acc, [stage, info]) => {
    if (stage === 'CLOSED_WON') return acc + info.value
    if (stage === 'CLOSED_LOST') return acc
    const prob = customProbabilities[stage] ?? 50
    return acc + (info.value * prob) / 100
  }, 0)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
            Revenue Forecasting & Pipeline Analytics
          </h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            Weighted revenue probabilities, pipeline distribution, and interactive scenario forecasting
          </p>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Total Pipeline Value</p>
          <p className="text-2xl font-extrabold text-slate-900">₹{data.totalPipelineValue.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">{data.totalDeals} total deals in system</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-blue-200 bg-blue-50/20 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">Weighted Forecast</p>
          <p className="text-2xl font-extrabold text-blue-900">₹{Math.round(data.totalWeightedForecast).toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-blue-600 font-medium mt-1">Probability-adjusted revenue</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-green-200 bg-green-50/20 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-green-700 mb-1">Commit Revenue</p>
          <p className="text-2xl font-extrabold text-green-900">₹{Math.round(data.commitValue).toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-green-600 font-medium mt-1">Closed Won + High Confidence</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Best Case Pipeline</p>
          <p className="text-2xl font-extrabold text-slate-900">₹{data.bestCaseValue.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Proposal + Negotiation stages</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Stage Breakdown List (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--color-border-default)] pb-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Pipeline Stage Distribution</h3>
              <p className="text-xs text-[var(--color-text-tertiary)]">Deal values and weighted calculations by stage</p>
            </div>
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>

          <div className="space-y-4">
            {Object.entries(data.stageBreakdown).map(([stage, info]) => {
              const share = data.totalPipelineValue ? Math.round((info.value / data.totalPipelineValue) * 100) : 0
              return (
                <div key={stage} className="p-3.5 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider', DEAL_STAGE_COLORS[stage])}>
                        {DEAL_STAGE_LABELS[stage] || stage}
                      </span>
                      <span className="text-[var(--color-text-tertiary)] font-medium">
                        {info.count} deal{info.count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 text-sm">₹{info.value.toLocaleString('en-IN')}</span>
                      <span className="text-[11px] text-slate-400 block font-normal">
                        Weighted: ₹{Math.round(info.weighted).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Share Bar */}
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${share}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Interactive "What-If" Scenario Simulator (1 col) */}
        <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 text-blue-600">
            <Sliders className="w-5 h-5" />
            <h3 className="text-sm font-bold text-slate-900">What-If Revenue Simulator</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Adjust stage win probabilities to simulate optimistic or pessimistic quarter-end forecasts.
          </p>

          <div className="space-y-4 pt-2">
            {(['LEAD', 'DISCOVERY', 'PROPOSAL', 'NEGOTIATION'] as const).map((stg) => (
              <div key={stg} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{DEAL_STAGE_LABELS[stg]} Win %</span>
                  <span className="font-bold text-blue-600">{customProbabilities[stg]}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={customProbabilities[stg]}
                  onChange={(e) => setCustomProbabilities(prev => ({ ...prev, [stg]: Number(e.target.value) }))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl shadow-lg space-y-1">
            <p className="text-[11px] text-blue-200 uppercase font-semibold tracking-wider">Simulated Forecast Revenue</p>
            <p className="text-2xl font-extrabold">₹{Math.round(simulatedForecast).toLocaleString('en-IN')}</p>
            <p className="text-[11px] text-blue-200 pt-1">
              VS Current Weighted: ₹{Math.round(data.totalWeightedForecast).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
