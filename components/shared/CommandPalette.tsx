'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search, User, TrendingUp, Building2, FolderKanban, Loader2, X, Command } from 'lucide-react'
import { useSearch, type SearchResult } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

const TYPE_CONFIG = {
  contact: {
    label: 'Contacts',
    icon: User,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  deal: {
    label: 'Deals',
    icon: TrendingUp,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  company: {
    label: 'Companies',
    icon: Building2,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  project: {
    label: 'Projects',
    icon: FolderKanban,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
} as const

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { results, isLoading } = useSearch(query)

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0)
  }, [results])

  const handleSelect = useCallback(
    (result: SearchResult) => {
      router.push(result.href)
      onClose()
    },
    [router, onClose]
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      handleSelect(results[activeIndex])
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  // Group results by type
  const grouped = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.type]) acc[r.type] = []
    acc[r.type].push(r)
    return acc
  }, {})

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Palette */}
      <div className="relative w-full max-w-xl mx-4 bg-white rounded-xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in slide-in-from-top-4 duration-150">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border-default)]">
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0 animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search contacts, deals, companies, projects..."
            className="flex-1 text-[14px] text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] bg-transparent outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-0.5 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] border border-[var(--color-border-default)] rounded">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {query.length >= 2 && !isLoading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="w-8 h-8 text-[var(--color-border-strong)] mb-3" />
              <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">No results for &ldquo;{query}&rdquo;</p>
              <p className="text-[12px] text-[var(--color-text-tertiary)] mt-1">Try a different search term</p>
            </div>
          )}

          {query.length < 2 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex items-center gap-1 mb-3">
                <kbd className="px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-text-secondary)] bg-[var(--color-bg-base)] border border-[var(--color-border-default)] rounded">⌘</kbd>
                <kbd className="px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-text-secondary)] bg-[var(--color-bg-base)] border border-[var(--color-border-default)] rounded">K</kbd>
              </div>
              <p className="text-[12px] text-[var(--color-text-tertiary)]">Type at least 2 characters to search</p>
            </div>
          )}

          {(Object.keys(TYPE_CONFIG) as Array<keyof typeof TYPE_CONFIG>).map((type) => {
            const group = grouped[type]
            if (!group?.length) return null
            const config = TYPE_CONFIG[type]
            const Icon = config.icon

            let flatIndex = 0
            Object.keys(TYPE_CONFIG).forEach((t) => {
              if (t === type) return
              flatIndex += grouped[t]?.length ?? 0
            })

            return (
              <div key={type}>
                <div className="px-4 py-1.5 bg-[var(--color-bg-base)] border-b border-[var(--color-border-default)]">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)]">
                    {config.label}
                  </span>
                </div>
                {group.map((result, idx) => {
                  const globalIdx = flatIndex + idx
                  const isActive = globalIdx === activeIndex
                  return (
                    <button
                      key={result.id}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setActiveIndex(globalIdx)}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                        isActive
                          ? 'bg-[var(--color-brand-accent)] text-white'
                          : 'hover:bg-[var(--color-bg-base)] text-[var(--color-text-primary)]'
                      )}
                    >
                      <div className={cn(
                        'w-7 h-7 rounded-md flex items-center justify-center shrink-0',
                        isActive ? 'bg-white/20' : `${config.bg}`
                      )}>
                        <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-white' : config.color)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn('text-[13px] font-medium truncate', isActive ? 'text-white' : 'text-[var(--color-text-primary)]')}>
                          {result.title}
                        </p>
                        {result.subtitle && (
                          <p className={cn('text-[11px] truncate mt-0.5', isActive ? 'text-white/70' : 'text-[var(--color-text-tertiary)]')}>
                            {result.subtitle}
                          </p>
                        )}
                      </div>
                      <span className={cn('text-[10px] shrink-0', isActive ? 'text-white/60' : 'text-[var(--color-text-tertiary)]')}>
                        ↵
                      </span>
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>

        {/* Footer */}
        {results.length > 0 && (
          <div className="px-4 py-2 border-t border-[var(--color-border-default)] bg-[var(--color-bg-base)] flex items-center gap-4 text-[10px] text-[var(--color-text-tertiary)]">
            <span className="flex items-center gap-1"><kbd className="font-mono">↑↓</kbd> Navigate</span>
            <span className="flex items-center gap-1"><kbd className="font-mono">↵</kbd> Open</span>
            <span className="flex items-center gap-1"><kbd className="font-mono">Esc</kbd> Close</span>
          </div>
        )}
      </div>
    </div>
  )
}
