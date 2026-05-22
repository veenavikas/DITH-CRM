export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-[var(--color-border-default)] border-t-[var(--color-brand-accent)] ${className ?? 'w-5 h-5'}`}
      role="status"
      aria-label="Loading"
    />
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24">
      <LoadingSpinner className="w-8 h-8" />
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-bg-subtle)]" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-[var(--color-bg-subtle)] rounded w-3/4" />
          <div className="h-2.5 bg-[var(--color-bg-subtle)] rounded w-1/2" />
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <div className="h-2.5 bg-[var(--color-bg-subtle)] rounded w-full" />
        <div className="h-2.5 bg-[var(--color-bg-subtle)] rounded w-2/3" />
      </div>
    </div>
  )
}
