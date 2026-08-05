'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface SearchResult {
  id: string
  type: 'contact' | 'deal' | 'company' | 'project'
  title: string
  subtitle: string
  href: string
}

export interface SearchResponse {
  success: boolean
  data: SearchResult[]
  query: string
}

export function useSearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  // Manual debounce — 250 ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 250)
    return () => clearTimeout(t)
  }, [query])

  const search = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 2) {
      setResults([])
      return
    }

    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setIsLoading(true)
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(q)}`,
        { signal: abortRef.current.signal }
      )
      const json: SearchResponse = await res.json()
      if (json.success) setResults(json.data)
    } catch (err: any) {
      if (err.name !== 'AbortError') setResults([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    search(debouncedQuery)
  }, [debouncedQuery, search])

  return { results, isLoading }
}
