'use client'

import { useState } from 'react'
import { CheckCircle2, ArrowRight, Building2, User, TrendingUp, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

interface LeadConvertModalProps {
  lead: {
    id: string
    name: string
    contact: string
    email?: string
    phone?: string
    source?: string
  }
  onClose: () => void
  onSuccess: () => void
}

export function LeadConvertModal({ lead, onClose, onSuccess }: LeadConvertModalProps) {
  const [createDeal, setCreateDeal] = useState(true)
  const [dealValue, setDealValue] = useState(150000)
  const [isConverting, setIsConverting] = useState(false)
  const queryClient = useQueryClient()

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsConverting(true)

    try {
      const res = await fetch('/api/leads/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: lead.name,
          contactName: lead.contact,
          email: lead.email,
          phone: lead.phone,
          source: lead.source,
          createDeal,
          dealValue,
        }),
      })

      const json = await res.json()
      if (json.success) {
        toast.success('Lead converted to Contact, Company & Deal!')
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
        queryClient.invalidateQueries({ queryKey: ['deals'] })
        queryClient.invalidateQueries({ queryKey: ['companies'] })
        onSuccess()
        onClose()
      } else {
        toast.error(json.error || 'Conversion failed')
      }
    } catch {
      toast.error('Network error during conversion')
    } finally {
      setIsConverting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-default)] bg-gradient-to-r from-green-600 to-emerald-700 text-white">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-200" />
            <div>
              <h2 className="text-[15px] font-bold">Convert Lead</h2>
              <p className="text-[11px] text-green-100">{lead.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleConvert} className="p-6 space-y-5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Converting this lead will automatically create interconnected records in your CRM database:
          </p>

          {/* Generated Entities Summary */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <span className="font-bold text-slate-900 block">New Company Account</span>
                <span className="text-slate-500">{lead.name}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <User className="w-4 h-4 text-green-600 shrink-0" />
              <div>
                <span className="font-bold text-slate-900 block">New Contact Profile</span>
                <span className="text-slate-500">{lead.contact} ({lead.email || 'No email'})</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 space-y-2">
              <label className="flex items-center gap-2 font-bold text-blue-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={createDeal}
                  onChange={(e) => setCreateDeal(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Create Sales Pipeline Deal
              </label>

              {createDeal && (
                <div className="pl-6 pt-1 space-y-1">
                  <label className="block text-[11px] font-semibold text-blue-900">
                    Estimated Deal Value (INR)
                  </label>
                  <input
                    type="number"
                    value={dealValue}
                    onChange={(e) => setDealValue(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-blue-300 rounded bg-white font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-2 flex justify-end gap-2 border-t border-[var(--color-border-default)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isConverting}
              className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-md shadow-green-600/20 disabled:opacity-50"
            >
              {isConverting ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Converting…</>
              ) : (
                <>Convert Lead Now <ArrowRight className="w-3.5 h-3.5" /></>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}
