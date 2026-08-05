'use client'

import { useState, useEffect } from 'react'
import { ShieldCheck, CopyCheck, AlertCircle, X, Check, Loader2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

interface DuplicateCluster {
  reason: string
  primary: { id: string; firstName: string; lastName: string; email?: string; phone?: string; company?: { name: string } }
  duplicate: { id: string; firstName: string; lastName: string; email?: string; phone?: string; company?: { name: string } }
}

interface ModalProps {
  onClose: () => void
}

export function DuplicateDetectorModal({ onClose }: ModalProps) {
  const [clusters, setClusters] = useState<DuplicateCluster[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [mergingId, setMergingId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const loadDuplicates = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/contacts/duplicates')
      const json = await res.json()
      if (json.success) {
        setClusters(json.data.clusters)
      }
    } catch {
      toast.error('Failed to load duplicate contacts')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDuplicates()
  }, [])

  const handleMerge = async (primaryId: string, duplicateId: string) => {
    setMergingId(duplicateId)
    try {
      const res = await fetch('/api/contacts/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryId, duplicateId }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Contacts merged cleanly!')
        setClusters(prev => prev.filter(c => c.duplicate.id !== duplicateId))
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
      } else {
        toast.error(json.error || 'Merge failed')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setMergingId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)]">
          <div className="flex items-center gap-2">
            <CopyCheck className="w-5 h-5 text-amber-600" />
            <div>
              <h2 className="text-[15px] font-bold text-[var(--color-text-primary)]">Data Hygiene & Duplicate Scanner</h2>
              <p className="text-[12px] text-[var(--color-text-tertiary)]">Detect & merge duplicate contacts</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mb-3 text-amber-500" />
              <p className="text-xs font-medium">Scanning contacts for duplicate emails & phone numbers...</p>
            </div>
          ) : clusters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Your Database is Clean!</h3>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                No duplicate email addresses or phone numbers detected among your active contacts.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 font-medium">
                Found <strong>{clusters.length} potential duplicate pair{clusters.length === 1 ? '' : 's'}</strong>:
              </p>

              {clusters.map((c, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-900 border-b border-amber-200/60 pb-2">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> {c.reason}
                    </span>
                    <span className="text-[10px] uppercase font-bold bg-amber-200/60 px-2 py-0.5 rounded text-amber-950">Duplicate Match</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {/* Primary */}
                    <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded uppercase mb-1 inline-block">Keep Record</span>
                      <p className="font-bold text-slate-900">{c.primary.firstName} {c.primary.lastName}</p>
                      <p className="text-[11px] text-slate-500">{c.primary.email || 'No email'}</p>
                      <p className="text-[11px] text-slate-500">{c.primary.phone || 'No phone'}</p>
                    </div>

                    {/* Duplicate to merge */}
                    <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded uppercase mb-1 inline-block">Duplicate to Merge</span>
                      <p className="font-bold text-slate-900">{c.duplicate.firstName} {c.duplicate.lastName}</p>
                      <p className="text-[11px] text-slate-500">{c.duplicate.email || 'No email'}</p>
                      <p className="text-[11px] text-slate-500">{c.duplicate.phone || 'No phone'}</p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => handleMerge(c.primary.id, c.duplicate.id)}
                      disabled={mergingId === c.duplicate.id}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      {mergingId === c.duplicate.id ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Merging…</>
                      ) : (
                        <>Merge Duplicate into Keep Record <ArrowRight className="w-3 h-3" /></>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[var(--color-bg-base)] border-t border-[var(--color-border-default)] flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-[var(--color-brand-primary)] text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors">
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
