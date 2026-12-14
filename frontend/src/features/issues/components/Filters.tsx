import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'
import { PRIORITIES, type IssueStats } from '../../../api/client'
import { cn } from '../../../lib/cn'
import { PriorityDot } from '../../../components/ui/Badge'
import { useCategories } from '../hooks/queries'
import type { IssueFilters, StatusFilter } from '../hooks/useIssueFilters'

type FilterProps = {
  filters: IssueFilters
  setFilters: (patch: Partial<IssueFilters>) => void
}

export function hasActiveFilters(filters: IssueFilters) {
  return filters.priority !== null || filters.categoryId !== null || filters.search !== ''
}

/** A native select with a visible prefix, e.g. "Priority: All priorities" (v2). */
export function LabeledSelect({
  prefix,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { prefix: string }) {
  return (
    <div
      className={cn(
        'relative flex h-10 items-center rounded-md border border-border bg-surface text-sm',
        'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25',
        className,
      )}
    >
      <span className="pointer-events-none pl-3 text-muted" aria-hidden>
        {prefix}:
      </span>
      <select
        className="h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-9 pl-1.5 font-medium focus:outline-none"
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted" aria-hidden />
    </div>
  )
}

export function PrioritySelect({ filters, setFilters, className }: FilterProps & { className?: string }) {
  return (
    <LabeledSelect
      prefix="Priority"
      aria-label="Filter by priority"
      className={className}
      value={filters.priority ?? ''}
      onChange={(e) => setFilters({ priority: (e.target.value || null) as IssueFilters['priority'] })}
    >
      <option value="">All priorities</option>
      {PRIORITIES.map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </LabeledSelect>
  )
}

export function CategorySelect({ filters, setFilters, className }: FilterProps & { className?: string }) {
  const categories = useCategories()
  return (
    <LabeledSelect
      prefix="Category"
      aria-label="Filter by category"
      className={className}
      value={filters.categoryId ?? ''}
      onChange={(e) => setFilters({ categoryId: e.target.value ? Number(e.target.value) : null })}
    >
      <option value="">All categories</option>
      {categories.data?.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </LabeledSelect>
  )
}

const STATUS_TABS: Array<{ key: StatusFilter; label: string; count: (s: IssueStats) => number }> = [
  { key: 'all', label: 'All Issues', count: (s) => s.total },
  { key: 'open', label: 'Open', count: (s) => s.open },
  { key: 'resolved', label: 'Resolved', count: (s) => s.resolved },
]

/** Desktop status tabs with counts. */
export function StatusTabs({ filters, setFilters, stats }: FilterProps & { stats?: IssueStats }) {
  return (
    <div role="group" aria-label="Status" className="flex gap-1 border-b border-border">
      {STATUS_TABS.map(({ key, label, count }) => {
        const active = filters.status === key
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => setFilters({ status: key })}
            className={cn(
              '-mb-px border-b-2 px-3 pt-1 pb-2.5 text-sm font-medium transition-colors',
              active ? 'border-success text-success-text' : 'border-transparent text-muted hover:text-fg',
            )}
          >
            {label}
            {stats && <span className="ml-1 tabular-nums">({count(stats)})</span>}
          </button>
        )
      })}
    </div>
  )
}

/** Mobile filter chips: status, then priority. */
export function FilterChips({ filters, setFilters, stats }: FilterProps & { stats?: IssueStats }) {
  const chip = (active: boolean) =>
    cn(
      'flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium',
      active ? 'border-success-strong bg-success-strong text-white' : 'border-border bg-surface text-fg',
    )

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Filters">
      {STATUS_TABS.map(({ key, label, count }) => (
        <button
          key={key}
          type="button"
          aria-pressed={filters.status === key}
          onClick={() => setFilters({ status: key })}
          className={chip(filters.status === key)}
        >
          {key === 'all' ? 'All' : label}
          {stats && <span className="tabular-nums">({count(stats)})</span>}
        </button>
      ))}
      <span className="w-px shrink-0 bg-border" aria-hidden />
      {PRIORITIES.map((p) => {
        const active = filters.priority === p
        return (
          <button
            key={p}
            type="button"
            aria-pressed={active}
            onClick={() => setFilters({ priority: active ? null : p })}
            className={chip(active)}
          >
            <PriorityDot priority={p} />
            {p}
          </button>
        )
      })}
    </div>
  )
}
