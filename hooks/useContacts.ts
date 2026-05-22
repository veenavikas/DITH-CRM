'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Contact, ContactFormData, ApiResponse, PaginatedResponse } from '@/types'

interface ContactsFilter {
  page?: number
  perPage?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  status?: string
  ownerId?: string
  companyId?: string
}

async function fetchContacts(filters: ContactsFilter): Promise<PaginatedResponse<Contact>> {
  const params = new URLSearchParams()
  if (filters.page) params.set('page', String(filters.page))
  if (filters.perPage) params.set('perPage', String(filters.perPage))
  if (filters.search) params.set('search', filters.search)
  if (filters.sortBy) params.set('sortBy', filters.sortBy)
  if (filters.sortOrder) params.set('sortOrder', filters.sortOrder)
  if (filters.status) params.set('filter[status]', filters.status)
  if (filters.ownerId) params.set('filter[ownerId]', filters.ownerId)
  if (filters.companyId) params.set('filter[companyId]', filters.companyId)

  const res = await fetch(`/api/contacts?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch contacts')
  return res.json()
}

async function fetchContact(id: string): Promise<ApiResponse<Contact>> {
  const res = await fetch(`/api/contacts/${id}`)
  if (!res.ok) throw new Error('Failed to fetch contact')
  return res.json()
}

async function createContact(data: ContactFormData): Promise<ApiResponse<Contact>> {
  const res = await fetch('/api/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function updateContact(id: string, data: Partial<ContactFormData>): Promise<ApiResponse<Contact>> {
  const res = await fetch(`/api/contacts/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

async function deleteContact(id: string): Promise<ApiResponse<null>> {
  const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
  return res.json()
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useContacts(filters: ContactsFilter = {}) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: () => fetchContacts(filters),
    staleTime: 30_000,
  })
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contact', id],
    queryFn: () => fetchContact(id),
    enabled: !!id,
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createContact,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Contact created')
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
      } else {
        toast.error(result.error)
      }
    },
    onError: () => toast.error('Network error. Please try again.'),
  })
}

export function useUpdateContact(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<ContactFormData>) => updateContact(id, data),
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Contact updated')
        queryClient.invalidateQueries({ queryKey: ['contact', id] })
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
      } else {
        toast.error(result.error)
      }
    },
    onError: () => toast.error('Network error. Please try again.'),
  })
}

export function useDeleteContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteContact,
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Contact deleted')
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
      } else {
        toast.error(result.error)
      }
    },
    onError: () => toast.error('Network error. Please try again.'),
  })
}
