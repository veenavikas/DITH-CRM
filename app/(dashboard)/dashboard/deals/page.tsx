'use client'

import { useState } from 'react'
import { Plus, LayoutGrid, List, FileText } from 'lucide-react'
import { useDeals, useCreateDeal } from '@/hooks/useDeals'
import { KanbanBoard } from '@/components/deals/KanbanBoard'
import { DealForm } from '@/components/deals/DealForm'
import { ProposalModal } from '@/components/deals/ProposalModal'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { DealStage } from '@/types'
import type { DealInput } from '@/lib/validations'

export default function DealsPage() {
  const { data, isLoading } = useDeals()
  const createDeal = useCreateDeal()
  const [showForm, setShowForm] = useState(false)
  const [showProposalModal, setShowProposalModal] = useState(false)
  const [initialStage, setInitialStage] = useState<DealStage>('LEAD')

  const handleAddDeal = (stage?: DealStage) => {
    if (stage) setInitialStage(stage)
    setShowForm(true)
  }

  const onSubmit = async (formData: DealInput) => {
    const result = await createDeal.mutateAsync(formData)
    if (result.success) setShowForm(false)
  }

  const deals = data?.success ? data.data : []

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">Deals</h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            Manage your sales pipeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowProposalModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
          >
            <FileText className="w-4 h-4 text-blue-400" />
            Create Proposal
          </button>
          <div className="flex items-center bg-[var(--color-bg-subtle)] p-1 rounded-lg border border-[var(--color-border-default)]">
            <button className="p-1.5 bg-white shadow-sm rounded-md text-[var(--color-brand-accent)]">
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]">
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => handleAddDeal()}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
          >
            <Plus className="w-4 h-4" />
            New deal
          </button>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="flex-1 overflow-hidden">
          <KanbanBoard initialDeals={deals} onAddDeal={handleAddDeal} />
        </div>
      )}

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowForm(false)}
            aria-label="Close form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">New deal</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <DealForm
                defaultValues={{ stage: initialStage }}
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={createDeal.isPending}
              />
            </div>
          </div>
        </div>
      )}
      {/* Proposal Modal */}
      {showProposalModal && (
        <ProposalModal onClose={() => setShowProposalModal(false)} />
      )}
    </div>
  )
}
