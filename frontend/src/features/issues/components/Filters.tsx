import { PRIORITIES, type IssueStats } from '../../../api/client'
import { cn } from '../../../lib/cn'
import { PriorityDot } from '../../../components/ui/Badge'
import { useCategories } from '../hooks/queries'
import type { IssueFilters, StatusFilter } from '../hooks/useIssueFilters'

type FilterProps = {
  filters: IssueFilters
  setFilters: (patch: Partial<IssueFilters>) => void
}

const selectClass =
  'h-10 rounded-md border border-border bg-surface px-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none'

export function hasActiveFilters(filters: IssueFilters) {
  return filters.priority !== null || filters.categoryId !== null || filters.search !== ''
}

export function PrioritySelect({ filters, setFilters, className }: FilterProps & { className?: string }) {
  return (
    <select
      aria-label="Filter by priority"
      className={cn(selectClass, className)}
      value={filters.priority ?? ''}
      onChange={(e) => setFilters({ priority: (e.target.value || null) as IssueFilters['priority'] })}
    >
      <option value="">All priorities</option>
      {PRIORITIES.map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </select>
  )
}

export function CategorySelect({ filters, setFilters, className }: FilterProps & { className?: string }) {
  const categories = useCategories()
  return (
    <select
      aria-label="Filter by category"
      className={cn(selectClass, className)}
      value={filters.categoryId ?? ''}
      onChange={(e) => setFilters({ categoryId: e.target.value ? Number(e.target.value) : null })}
    >
      <option value="">All categories</option>
      {categories.data?.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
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
              active ? 'border-success text-fg' : 'border-transparent text-muted hover:text-fg',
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
      active ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-fg',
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
