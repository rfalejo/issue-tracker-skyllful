import { useState, type ReactNode } from 'react'
import type { components } from '../../../api/schema'
import { PriorityDot } from '../../../components/ui/Badge'
import { formatDuration, formatPercent } from '../format'
import { SERIES } from '../series'
import { ChartCard, DataTable, LegendItem } from './ChartCard'

type CategoryBreakdown = components['schemas']['CategoryBreakdown']
type PriorityBreakdown = components['schemas']['PriorityBreakdown']

/** Hover/focus readout for bar marks: the mark is the hit target. */
function useTip() {
  const [tip, setTip] = useState<{ row: number; text: string } | null>(null)
  const bind = (row: number, text: string) => ({
    tabIndex: 0,
    'aria-label': text,
    onPointerEnter: () => setTip({ row, text }),
    onPointerLeave: () => setTip(null),
    onFocus: () => setTip({ row, text }),
    onBlur: () => setTip(null),
  })
  return { tip, bind }
}

function Tip({ text }: { text: string }) {
  return (
    <span className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium whitespace-nowrap text-fg shadow-lg">
      {text}
    </span>
  )
}

/** Rows share one grid, so the label column fits the longest label and bars line up. */
function Rows({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[max-content_1fr_auto] items-center gap-x-3 text-sm">{children}</div>
}

/** One horizontal bar row: label on the left, track, one number at the end. */
function Row({ label, value, children }: { label: ReactNode; value: string; children: ReactNode }) {
  return (
    <>
      <span className="py-1.5">{label}</span>
      <div className="relative py-1.5">{children}</div>
      <span className="min-w-12 py-1.5 text-right font-semibold">{value}</span>
    </>
  )
}

/** Bar mark: square at the baseline, 4px rounded data end, capped at 20px thick. */
const barEnd = 'rounded-r-[4px]'

export function CategoryRates({
  categories,
  dimmed,
  className,
}: {
  categories: CategoryBreakdown[]
  dimmed?: boolean
  className?: string
}) {
  const { tip, bind } = useTip()
  return (
    <ChartCard
      title="Resolution rate by category"
      subtitle="Share of issues created in the period that are resolved"
      className={className}
      dimmed={dimmed}
      table={
        <DataTable
          head={['Category', 'Created', 'Resolved', 'Rate']}
          rows={categories.map((c) => [c.categoryName, c.created, c.resolved, formatPercent(c.resolutionRate)])}
        />
      }
    >
      <Rows>
        {categories.map((c, i) => {
          const text = `${c.categoryName}: ${c.resolved} of ${c.created} resolved (${formatPercent(c.resolutionRate)})`
          return (
            <Row key={c.categoryId} label={c.categoryName} value={formatPercent(c.resolutionRate)}>
              {/* Meter: thin track with the share filled. */}
              <div
                {...bind(i, text)}
                className="relative h-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
                style={{ background: SERIES.track }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(c.resolutionRate ?? 0) * 100}%`,
                    background: SERIES.resolved,
                  }}
                />
                {tip?.row === i && <Tip text={`${c.resolved}/${c.created} resolved`} />}
              </div>
            </Row>
          )
        })}
      </Rows>
    </ChartCard>
  )
}

export function PriorityBreakdownChart({
  priorities,
  dimmed,
  className,
}: {
  priorities: PriorityBreakdown[]
  dimmed?: boolean
  className?: string
}) {
  const { tip, bind } = useTip()
  const max = Math.max(1, ...priorities.map((p) => p.created))
  return (
    <ChartCard
      title="Issues by priority"
      subtitle="Issues created in the period, by current status"
      className={className}
      dimmed={dimmed}
      legend={
        <div className="flex gap-4">
          <LegendItem kind="bar" color={SERIES.resolved} label="Resolved" />
          <LegendItem kind="bar" color={SERIES.open} label="Open" />
        </div>
      }
      table={
        <DataTable
          head={['Priority', 'Created', 'Resolved', 'Open']}
          rows={priorities.map((p) => [p.priority, p.created, p.resolved, p.open])}
        />
      }
    >
      <Rows>
        {priorities.map((p, i) => (
          <Row
            key={p.priority}
            label={
              <span className="flex items-center gap-2">
                <PriorityDot priority={p.priority} />
                {p.priority}
              </span>
            }
            value={String(p.created)}
          >
            <div className="flex h-5 gap-0.5" style={{ width: `${(p.created / max) * 100}%` }}>
              {(['resolved', 'open'] as const).map((key, k) => {
                const count = p[key]
                if (count === 0) return null
                const last = key === 'open' || p.open === 0
                return (
                  <div
                    key={key}
                    {...bind(i * 2 + k, `${p.priority}: ${count} ${key}`)}
                    className={`relative h-full outline-none focus-visible:ring-2 focus-visible:ring-primary ${last ? barEnd : ''}`}
                    style={{ flexGrow: count, background: SERIES[key] }}
                  >
                    {tip?.row === i * 2 + k && <Tip text={`${count} ${key}`} />}
                  </div>
                )
              })}
            </div>
          </Row>
        ))}
      </Rows>
    </ChartCard>
  )
}

export function ResolveTimeByPriority({
  priorities,
  dimmed,
  className,
}: {
  priorities: PriorityBreakdown[]
  dimmed?: boolean
  className?: string
}) {
  const { tip, bind } = useTip()
  const max = Math.max(1, ...priorities.map((p) => p.medianHoursToResolve ?? 0))
  return (
    <ChartCard
      title="Time to resolve by priority"
      subtitle="Median time from report to resolution, for issues resolved in the period"
      className={className}
      dimmed={dimmed}
      table={
        <DataTable
          head={['Priority', 'Median time to resolve']}
          rows={priorities.map((p) => [p.priority, formatDuration(p.medianHoursToResolve)])}
        />
      }
    >
      <Rows>
        {priorities.map((p, i) => (
          <Row
            key={p.priority}
            label={
              <span className="flex items-center gap-2">
                <PriorityDot priority={p.priority} />
                {p.priority}
              </span>
            }
            value={formatDuration(p.medianHoursToResolve)}
          >
            {p.medianHoursToResolve !== null && (
              <div
                {...bind(i, `${p.priority}: median ${formatDuration(p.medianHoursToResolve)}`)}
                className={`relative h-5 outline-none focus-visible:ring-2 focus-visible:ring-primary ${barEnd}`}
                style={{
                  width: `${Math.max(1, (p.medianHoursToResolve / max) * 100)}%`,
                  background: SERIES.resolved,
                }}
              >
                {tip?.row === i && <Tip text={formatDuration(p.medianHoursToResolve)} />}
              </div>
            )}
          </Row>
        ))}
      </Rows>
    </ChartCard>
  )
}
