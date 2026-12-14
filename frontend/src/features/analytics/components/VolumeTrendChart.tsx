import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useElementWidth } from '../../../lib/useElementWidth'
import { formatDay } from '../format'
import { SERIES } from '../series'
import { ChartCard, DataTable, LegendItem } from './ChartCard'

type Day = { date: string; created: number; resolved: number }

const HEIGHT = 240
const M = { top: 12, right: 12, bottom: 28, left: 36 }

/** Round the axis up to a clean number and pick ~4 ticks. */
function niceTicks(max: number): number[] {
  const target = Math.max(max, 4)
  const rough = target / 4
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude
  const top = Math.ceil(target / step) * step
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
}

export function VolumeTrendChart({ days, dimmed, className }: { days: Day[]; dimmed?: boolean; className?: string }) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)
  // Read out to screen readers on keyboard moves only; pointer moves would announce every pixel.
  const [announcement, setAnnouncement] = useState('')

  const totals = days.reduce(
    (t, d) => ({
      created: t.created + d.created,
      resolved: t.resolved + d.resolved,
    }),
    {
      created: 0,
      resolved: 0,
    },
  )

  const plotW = Math.max(0, width - M.left - M.right)
  const plotH = HEIGHT - M.top - M.bottom
  const ticks = niceTicks(Math.max(0, ...days.map((d) => Math.max(d.created, d.resolved))))
  const yMax = ticks.at(-1) ?? 1
  const x = (i: number) => M.left + (days.length <= 1 ? plotW / 2 : (i / (days.length - 1)) * plotW)
  const y = (v: number) => M.top + plotH - (v / yMax) * plotH
  const path = (key: 'created' | 'resolved') =>
    days.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join('')

  // Label every k-th day so labels stay at least ~64px apart; always label the last day.
  const every = Math.max(1, Math.ceil(64 / Math.max(1, plotW / Math.max(1, days.length - 1))))
  const labelled = days.map((_, i) => (days.length - 1 - i) % every === 0)

  const onPointerMove = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - box.left) / box.width
    setActive(Math.min(days.length - 1, Math.max(0, Math.round(ratio * (days.length - 1)))))
  }

  const readDay = (index: number) => {
    setActive(index)
    const day = days[index]
    if (day) setAnnouncement(`${formatDay(day.date, true)}: ${day.created} created, ${day.resolved} resolved`)
  }

  const last = days.length - 1
  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: Math.min(last, (active ?? -1) + 1),
      ArrowLeft: Math.max(0, (active ?? days.length) - 1),
      Home: 0,
      End: last,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    readDay(next)
  }

  const current = active !== null ? days[active] : null
  const tipLeft = active !== null ? Math.min(Math.max(x(active) - 80, 0), Math.max(0, width - 160)) : 0

  return (
    <ChartCard
      title="Ticket volume"
      subtitle={`Issues created and resolved per day, last ${days.length} days`}
      className={className}
      dimmed={dimmed}
      legend={
        <div className="flex gap-4">
          <LegendItem kind="line" color={SERIES.created} label={`Created (${totals.created})`} />
          <LegendItem kind="line" color={SERIES.resolved} label={`Resolved (${totals.resolved})`} />
        </div>
      }
      table={
        <DataTable
          head={['Date', 'Created', 'Resolved']}
          rows={days.map((d) => [formatDay(d.date, true), d.created, d.resolved])}
        />
      }
    >
      <div ref={ref} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg width={width} height={HEIGHT} className="block overflow-visible text-[11px]" aria-hidden>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
                <text
                  x={M.left - 8}
                  y={y(t)}
                  dy="0.32em"
                  textAnchor="end"
                  fill="var(--text-muted)"
                  className="tabular-nums"
                >
                  {t}
                </text>
              </g>
            ))}
            {days.map(
              (d, i) =>
                labelled[i] && (
                  <text key={d.date} x={x(i)} y={HEIGHT - 8} textAnchor="middle" fill="var(--text-muted)">
                    {formatDay(d.date)}
                  </text>
                ),
            )}
            {active !== null && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={M.top}
                y2={M.top + plotH}
                stroke="var(--text-muted)"
                strokeWidth={1}
              />
            )}
            <path
              d={path('created')}
              fill="none"
              stroke={SERIES.created}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d={path('resolved')}
              fill="none"
              stroke={SERIES.resolved}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {current &&
              (['created', 'resolved'] as const).map((key) => (
                <circle
                  key={key}
                  cx={x(active ?? 0)}
                  cy={y(current[key])}
                  r={4.5}
                  fill={SERIES[key]}
                  stroke="var(--surface)"
                  strokeWidth={2}
                />
              ))}
          </svg>
        )}

        {/* Interaction layer: the crosshair snaps to the nearest day; arrow keys move it. */}
        <svg width={width} height={HEIGHT} className="absolute inset-0">
          <rect
            x={M.left}
            y={0}
            width={plotW}
            height={HEIGHT - M.bottom}
            fill="transparent"
            tabIndex={0}
            role="img"
            aria-label={`Ticket volume chart: ${totals.created} created and ${totals.resolved} resolved. Use the arrow keys to read each day, or View as table below.`}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setActive(null)}
            onFocus={() => readDay(active ?? last)}
            onBlur={() => {
              setActive(null)
              setAnnouncement('')
            }}
            onKeyDown={onKeyDown}
            className="cursor-crosshair outline-none focus-visible:stroke-primary"
          />
        </svg>

        <output className="sr-only">{announcement}</output>

        {/* Visual tooltip only: the output above speaks for keyboard users. */}
        {current && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 w-40 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg"
            style={{ left: tipLeft }}
          >
            <p className="mb-1 text-muted">{formatDay(current.date, true)}</p>
            {(['created', 'resolved'] as const).map((key) => (
              <p key={key} className="flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: SERIES[key] }} />
                <span className="font-semibold text-fg tabular-nums">{current[key]}</span>
                <span className="text-muted">{key === 'created' ? 'created' : 'resolved'}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </ChartCard>
  )
}
