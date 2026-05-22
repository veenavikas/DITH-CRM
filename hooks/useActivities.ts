'use client'

import { useQuery } from '@tanstack/react-query'
import type { Activity, ApiResponse } from '@/types'

interface ActivityFilters {
  type?: string
  limit?: number
}

async function fetchActivities(filters: ActivityFilters): Promise<ApiResponse<Activity[]>> {
  const params = new URLSearchParams()
  if (filters.type) params.set('type', filters.type)
  if (filters.limit) params.set('limit', filters.limit.toString())

  const res = await fetch(`/api/activities?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch activities')
  return res.json()
}

export function useActivities(filters: ActivityFilters = {}) {
  return useQuery({
    queryKey: ['activities', filters],
    queryFn: () => fetchActivities(filters),
  })
}
