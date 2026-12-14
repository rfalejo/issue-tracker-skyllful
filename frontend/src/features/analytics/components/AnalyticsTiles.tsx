import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import type { components } from '../../../api/schema'
import { cn } from '../../../lib/cn'
import { formatDuration, formatPercent } from '../format'

type Summary = components['schemas']['AnalyticsSummary']

type Delta = {
  text: string
  direction: 'up' | 'down' | 'flat'
  good?: boolean
}

function Ring({ value }: { value: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 56 56" className="size-14 shrink-0 -rotate-90" aria-hidden>
      <circle cx="28" cy="28" r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke="var(--success)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${value * c} ${c}`}
      />
    </svg>
  )
}

function DeltaLine({ delta, period }: { delta: Delta | null; period: string }) {
  if (!delta) return <p className="mt-2 text-xs text-muted">No data for the previous {period}</p>
  const Icon = delta.direction === 'up' ? ArrowUpRight : delta.direction === 'down' ? ArrowDownRight : Minus
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-1 text-xs">
      <span
        className={cn(
          'flex items-center gap-1 font-medium whitespace-nowrap',
          delta.good === undefined || delta.direction === 'flat'
            ? 'text-muted'
            : delta.good
              ? 'text-success-text'
              : 'text-danger',
        )}
      >
        <Icon className="size-3.5" aria-hidden />
        {delta.text}
      </span>
      <span className="whitespace-nowrap text-muted">vs previous {period}</span>
    </p>
  )
}

function direction(change: number): Delta['direction'] {
  return Math.abs(change) < 1e-9 ? 'flat' : change > 0 ? 'up' : 'down'
}

function percentChange(current: number, previous: number, upIsGood?: boolean): Delta | null {
  if (previous === 0) return null
  const change = (current - previous) / previous
  const d = direction(change)
  return {
    text: `${change > 0 ? '+' : ''}${Math.round(change * 100)}%`,
    direction: d,
    good: upIsGood === undefined ? undefined : (d === 'up') === upIsGood,
  }
}

export function AnalyticsTiles({ current, previous, days }: { current: Summary; previous: Summary; days: number }) {
  const period = `${days} days`
  const rateDelta: Delta | null =
    current.resolutionRate == null || previous.resolutionRate == null
      ? null
      : (() => {
          const points = Math.round((current.resolutionRate - previous.resolutionRate) * 100)
          const d = direction(points)
          return {
            text: `${points > 0 ? '+' : ''}${points} pts`,
            direction: d,
            good: d === 'up',
          }
        })()
  const timeDelta: Delta | null =
    current.medianHoursToResolve == null || previous.medianHoursToResolve == null
      ? null
      : (() => {
          const change = current.medianHoursToResolve - previous.medianHoursToResolve
          const d = direction(Math.round(change * 10))
          return {
            text: `${change > 0 ? '+' : '−'}${formatDuration(Math.abs(change))}`,
            direction: d,
            good: d === 'down',
          }
        })()

  const tiles = [
    {
      label: 'Issues logged',
      value: String(current.created),
      note: `${current.createdResolved} resolved, ${current.createdOpen} open`,
      delta: percentChange(current.created, previous.created),
    },
    {
      label: 'Resolved',
      value: String(current.resolved),
      note: 'Resolved in the period, whenever reported',
      delta: percentChange(current.resolved, previous.resolved, true),
    },
    {
      label: 'Resolution rate',
      value: formatPercent(current.resolutionRate),
      note: `${current.createdResolved} of ${current.created} resolved`,
      delta: rateDelta,
      ring: current.resolutionRate ?? 0,
    },
    {
      label: 'Median time to resolve',
      value: formatDuration(current.medianHoursToResolve),
      note: 'Typical time from report to resolution',
      delta: timeDelta,
    },
  ]

  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="flex flex-col rounded-xl border border-border bg-surface p-4 shadow-card">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{t.label}</p>
              <p className="mt-1 text-[28px] leading-none font-bold">{t.value}</p>
            </div>
            {t.ring !== undefined && (
              <span className="hidden sm:block">
                <Ring value={t.ring} />
              </span>
            )}
          </div>
          <DeltaLine delta={t.delta} period={period} />
          <p className="mt-auto border-t border-border pt-2 text-xs text-muted [margin-top:0.75rem]">{t.note}</p>
        </div>
      ))}
    </section>
  )
}
