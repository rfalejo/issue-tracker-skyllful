import { Plus } from 'lucide-react'
import { useCallback } from 'react'
import { useParams } from 'react-router'
import { ThemeToggle } from '../../../components/ThemeToggle'
import { Logo } from '../../../components/Logo'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../lib/cn'
import { useAddIssue } from '../components/AddIssueDialog'
import { CategorySelect, FilterChips, hasActiveFilters, PrioritySelect, StatusTabs } from '../components/Filters'
import { IssueCards } from '../components/IssueCards'
import { IssueDetail } from '../components/IssueDetail'
import { IssueTable } from '../components/IssueTable'
import { Pagination } from '../components/Pagination'
import { SearchInput } from '../components/SearchInput'
import { StatTiles, SummaryCard } from '../components/Stats'
import { PAGE_SIZE, useIssues, useIssueStats } from '../hooks/queries'
import { useIssueFilters } from '../hooks/useIssueFilters'

export function IssuesPage() {
  const params = useParams()
  const selectedId = params.id && /^\d+$/.test(params.id) ? Number(params.id) : null
  const hasDetail = params.id !== undefined

  const { filters, setFilters, searchString } = useIssueFilters()
  const issues = useIssues(filters)
  const stats = useIssueStats().data
  const openAddIssue = useAddIssue()
  const onSearch = useCallback((search: string) => setFilters({ search }), [setFilters])

  const list = issues.data
  const clearFilters = () => setFilters({ priority: null, categoryId: null, search: '' })

  return (
    <div className="mx-auto max-w-[1400px] md:p-6 lg:p-8">
      {/* Mobile header */}
      <header
        className={cn(
          'flex items-center gap-3 border-b border-border bg-surface px-4 py-3 md:hidden',
          hasDetail && 'hidden',
        )}
      >
        <Logo className="shrink-0 text-fg" />
        <SearchInput value={filters.search} onChange={onSearch} className="min-w-0 flex-1" />
        <ThemeToggle className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-muted" />
      </header>

      {/* Desktop header */}
      <header className="mb-6 hidden items-center justify-between md:flex">
        <div>
          <h1 className="text-2xl font-bold">Issues Dashboard</h1>
          <p className="mt-1 text-muted">Track, prioritize, and resolve team tickets</p>
        </div>
        <Button onClick={openAddIssue} className="uppercase">
          <Plus className="size-4" strokeWidth={3} aria-hidden />
          Add New Issue
        </Button>
      </header>

      <div className={cn('space-y-4 px-4 pt-4 md:px-0 md:pt-0', hasDetail && 'hidden md:block')}>
        <div className={cn('hidden md:block', hasDetail && 'md:hidden')}>
          <StatTiles stats={stats} />
        </div>
        <div className="md:hidden">
          <SummaryCard stats={stats} />
        </div>

        <div className="hidden flex-wrap items-center gap-3 md:flex">
          <SearchInput value={filters.search} onChange={onSearch} className="w-72" />
          <PrioritySelect filters={filters} setFilters={setFilters} />
          <CategorySelect filters={filters} setFilters={setFilters} />
          {hasActiveFilters(filters) && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-primary">
              Clear filters
            </Button>
          )}
        </div>

        <div className="hidden md:block">
          <StatusTabs filters={filters} setFilters={setFilters} stats={stats} />
        </div>
        <div className="space-y-3 md:hidden">
          <FilterChips filters={filters} setFilters={setFilters} stats={stats} />
          <CategorySelect filters={filters} setFilters={setFilters} className="w-full" />
        </div>
      </div>

      <div className={cn('flex gap-6', hasDetail ? 'md:mt-4' : 'mt-4')}>
        <section
          aria-label="Issues"
          aria-busy={issues.isFetching}
          className={cn('min-w-0 px-4 md:px-0', hasDetail ? 'hidden w-[380px] shrink-0 md:block' : 'flex-1')}
        >
          {issues.isError ? (
            <div className="rounded-lg border border-border bg-surface p-8 text-center">
              <p className="font-semibold">Could not load issues.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => issues.refetch()}>
                Try again
              </Button>
            </div>
          ) : !list ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
              ))}
            </div>
          ) : list.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-surface p-10 text-center">
              <p className="font-semibold">No issues found</p>
              <p className="mt-1 text-sm text-muted">
                {hasActiveFilters(filters) || filters.status !== 'all'
                  ? 'Try a different search or filter.'
                  : 'Add the first issue to get started.'}
              </p>
              {hasActiveFilters(filters) && (
                <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className={cn('hidden', !hasDetail && 'md:block')}>
                <IssueTable issues={list.items} searchString={searchString} />
              </div>
              <div className={cn(!hasDetail && 'md:hidden')}>
                <IssueCards issues={list.items} selectedId={selectedId} searchString={searchString} />
              </div>
              <Pagination
                page={list.page}
                pageSize={PAGE_SIZE}
                totalCount={list.totalCount}
                onPageChange={(page) => setFilters({ page })}
              />
            </>
          )}
        </section>

        {hasDetail && <IssueDetail id={selectedId ?? 0} backTo={`/issues${searchString}`} />}
      </div>
    </div>
  )
}
