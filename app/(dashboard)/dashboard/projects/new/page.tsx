'use client'

import { use, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDeal } from '@/hooks/useDeals'
import { useCreateProject } from '@/hooks/useProjects'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { ArrowLeft } from 'lucide-react'
import type { ProjectInput } from '@/lib/validations'

export default function NewProjectPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dealId = searchParams.get('dealId')
  
  const { data: dealData, isLoading: isLoadingDeal } = useDeal(dealId || '')
  const createProject = useCreateProject()

  const [initialValues, setInitialValues] = useState<Partial<ProjectInput>>({})

  useEffect(() => {
    if (dealData?.success && 'data' in dealData) {
      const deal = dealData.data
      setInitialValues({
        name: deal.title,
        budget: deal.value,
        currency: deal.currency,
        companyId: deal.companyId || '',
        description: `Project launched from Deal: ${deal.title}\n\nNotes from deal:\n${deal.notes || ''}`,
      })
    }
  }, [dealData])

  const onSubmit = async (formData: ProjectInput) => {
    const result = await createProject.mutateAsync(formData)
    if (result.success && 'data' in result) {
      router.push(`/dashboard/projects/${result.data.id}`)
    }
  }

  if (dealId && isLoadingDeal) return <PageLoader />

  return (
    <div className="max-w-2xl mx-auto py-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white p-8 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            {dealId ? 'Launch Project from Deal' : 'Create New Project'}
          </h1>
          <p className="text-[var(--color-text-tertiary)] mt-1">
            {dealId && dealData?.success 
              ? `Converting "${dealData.data.title}" into an active project.`
              : 'Set up a new workspace for your client delivery.'}
          </p>
        </div>

        <ProjectForm
          defaultValues={initialValues}
          onSubmit={onSubmit}
          onCancel={() => router.back()}
          isLoading={createProject.isPending}
          submitLabel={dealId ? 'Launch Project' : 'Create Project'}
        />
      </div>
    </div>
  )
}
