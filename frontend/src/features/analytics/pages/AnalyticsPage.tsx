import { Logo } from '../../../components/Logo'
import { ThemeToggle } from '../../../components/ThemeToggle'
import { Button } from '../../../components/ui/Button'
import { LabeledSelect } from '../../../components/ui/LabeledSelect'
import { useCategories } from '../../issues/hooks/queries'
import { AnalyticsTiles } from '../components/AnalyticsTiles'
import { CategoryRates, PriorityBreakdownChart, ResolveTimeByPriority } from '../components/BarCharts'
import { VolumeTrendChart } from '../components/VolumeTrendChart'
import { PERIODS, useAnalytics, useAnalyticsFilters, type PeriodDays } from '../hooks/useAnalytics'

function Placeholder({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl border border-border bg-surface ${className ?? ''}`} />
}

export function AnalyticsPage() {
  const { filters, setFilters } = useAnalyticsFilters()
  const analytics = useAnalytics(filters)
  const categories = useCategories()
  const data = analytics.data
  const dimmed = analytics.isPlaceholderData

  return (
    <div className="mx-auto max-w-[1400px] md:p-6 lg:p-8">
      <header className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 md:hidden">
        <Logo className="shrink-0 text-fg" />
        <span className="flex-1 truncate text-base font-semibold">Analytics</span>
        <ThemeToggle className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-muted" />
      </header>

      <div className="space-y-4 px-4 pt-4 md:space-y-6 md:px-0 md:pt-0">
        <header className="hidden md:block">
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="mt-1 text-muted">Resolution performance and ticket volume over time</p>
        </header>

        {/* Filters: one row above everything they scope. */}
        <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap" role="group" aria-label="Filters">
          <LabeledSelect
            prefix="Period"
            aria-label="Period"
            value={filters.days}
            onChange={(e) => setFilters({ days: Number(e.target.value) as PeriodDays })}
          >
            {PERIODS.map((d) => (
              <option key={d} value={d}>
                Last {d} days
              </option>
            ))}
          </LabeledSelect>
          <LabeledSelect
            prefix="Category"
            aria-label="Category"
            value={filters.categoryId ?? ''}
            onChange={(e) =>
              setFilters({
                categoryId: e.target.value ? Number(e.target.value) : null,
              })
            }
          >
            <option value="">All categories</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </LabeledSelect>
        </div>

        {analytics.isError ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="font-semibold">Could not load analytics.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => analytics.refetch()}>
              Try again
            </Button>
          </div>
        ) : !data ? (
          <div className="space-y-4 md:space-y-6" aria-busy="true">
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Placeholder key={i} className="h-[136px]" />
              ))}
            </div>
            <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
              <Placeholder className="h-[340px] lg:col-span-2" />
              <Placeholder className="h-[340px]" />
            </div>
          </div>
        ) : (
          <>
            <AnalyticsTiles current={data.current} previous={data.previous} days={data.period.days} />
            <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
              <VolumeTrendChart days={data.daily} dimmed={dimmed} className="lg:col-span-2" />
              <CategoryRates categories={data.byCategory} dimmed={dimmed} />
            </div>
            <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
              <PriorityBreakdownChart priorities={data.byPriority} dimmed={dimmed} />
              <ResolveTimeByPriority priorities={data.byPriority} dimmed={dimmed} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
