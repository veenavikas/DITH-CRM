'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Deal, DealInput, ApiResponse } from '@/types'

interface DealsFilter {
  stage?: string
  contactId?: string
  companyId?: string
}

async function fetchDeals(filters: DealsFilter): Promise<ApiResponse<Deal[]>> {
  const params = new URLSearchParams()
  if (filters.stage) params.set('stage', filters.stage)
  if (filters.contactId) params.set('contactId', filters.contactId)
  if (filters.companyId) params.set('companyId', filters.companyId)

  const res = await fetch(`/api/deals?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch deals')
  return res.json()
}

async function fetchDeal(id: string): Promise<ApiResponse<Deal>> {
  const res = await fetch(`/api/deals/${id}`)
  if (!res.ok) throw new Error('Failed to fetch deal')
  return res.json()
}

async function createDeal(data: DealInput): Promise<ApiResponse<Deal>> {
  const res = await fetch('/api/deals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function updateDeal(id: string, data: Partial<DealInput>): Promise<ApiResponse<Deal>> {
  const res = await fetch(`/api/deals/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function deleteDeal(id: string): Promise<ApiResponse<null>> {
  const res = await fetch(`/api/deals/${id}`, { method: 'DELETE' })
  return res.json()
}

export function useDeals(filters: DealsFilter = {}) {
  return useQuery({
    queryKey: ['deals', filters],
    queryFn: () => fetchDeals(filters),
  })
}

export function useDeal(id: string) {
  return useQuery({
    queryKey: ['deal', id],
    queryFn: () => fetchDeal(id),
    enabled: !!id,
  })
}

export function useCreateDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDeal,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Deal created')
        queryClient.invalidateQueries({ queryKey: ['deals'] })
      } else {
        toast.error(result.error)
      }
    },
  })
}

export function useUpdateDeal(id?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id: dealId, data }: { id: string; data: Partial<DealInput> }) => updateDeal(dealId, data),
    onSuccess: (result, variables) => {
      if (result.success) {
        toast.success('Deal updated')
        queryClient.invalidateQueries({ queryKey: ['deals'] })
        queryClient.invalidateQueries({ queryKey: ['deal', variables.id] })
      } else {
        toast.error(result.error)
      }
    },
  })
}

export function useDeleteDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDeal,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Deal deleted')
        queryClient.invalidateQueries({ queryKey: ['deals'] })
      } else {
        toast.error(result.error)
      }
    },
  })
}
