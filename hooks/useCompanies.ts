'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Company, CompanyInput, ApiResponse } from '@/types'

async function fetchCompanies(): Promise<ApiResponse<Company[]>> {
  const res = await fetch('/api/companies')
  if (!res.ok) throw new Error('Failed to fetch companies')
  return res.json()
}

async function fetchCompany(id: string): Promise<ApiResponse<Company>> {
  const res = await fetch(`/api/companies/${id}`)
  if (!res.ok) throw new Error('Failed to fetch company')
  return res.json()
}

async function createCompany(data: CompanyInput): Promise<ApiResponse<Company>> {
  const res = await fetch('/api/companies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function updateCompany(id: string, data: Partial<CompanyInput>): Promise<ApiResponse<Company>> {
  const res = await fetch(`/api/companies/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function deleteCompany(id: string): Promise<ApiResponse<null>> {
  const res = await fetch(`/api/companies/${id}`, { method: 'DELETE' })
  return res.json()
}

export function useCompanies() {
  return useQuery({
    queryKey: ['companies'],
    queryFn: fetchCompanies,
  })
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ['company', id],
    queryFn: () => fetchCompany(id),
    enabled: !!id,
  })
}

export function useCreateCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCompany,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Company created')
        queryClient.invalidateQueries({ queryKey: ['companies'] })
      } else {
        toast.error(result.error)
      }
    },
  })
}

export function useUpdateCompany(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<CompanyInput>) => updateCompany(id, data),
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Company updated')
        queryClient.invalidateQueries({ queryKey: ['companies'] })
        queryClient.invalidateQueries({ queryKey: ['company', id] })
      } else {
        toast.error(result.error)
      }
    },
  })
}

export function useDeleteCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCompany,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Company deleted')
        queryClient.invalidateQueries({ queryKey: ['companies'] })
      } else {
        toast.error(result.error)
      }
    },
  })
}
