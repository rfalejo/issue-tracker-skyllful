import type { IssueStats } from '../../../api/client'

function rate(stats: IssueStats) {
  return stats.total === 0 ? 0 : Math.round((stats.resolved / stats.total) * 100)
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="mt-3 h-1.5 rounded-full bg-border" aria-hidden>
      <div className="h-full rounded-full transition-[width]" style={{ width: `${value}%`, background: color }} />
    </div>
  )
}

/** Desktop stat tiles. */
export function StatTiles({ stats }: { stats?: IssueStats }) {
  const tiles = stats
    ? [
        { label: 'Total Issues', value: String(stats.total) },
        {
          label: 'Open Issues',
          value: String(stats.open),
          color: 'var(--primary)',
          bar: stats.total ? (stats.open / stats.total) * 100 : 0,
        },
        {
          label: 'Resolved',
          value: String(stats.resolved),
          color: 'var(--success)',
          bar: stats.total ? (stats.resolved / stats.total) * 100 : 0,
        },
        { label: 'Resolution Rate', value: `${rate(stats)}%`, color: 'var(--success)', bar: rate(stats) },
      ]
    : []

  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats
        ? tiles.map((t) => (
            <div key={t.label} className="rounded-lg border border-border bg-surface p-4 shadow-card">
              <p className="text-sm text-muted">{t.label}</p>
              <p className="mt-1 text-[28px] leading-none font-bold tabular-nums" style={{ color: t.color }}>
                {t.value}
              </p>
              {t.bar !== undefined && <Bar value={t.bar} color={t.color} />}
            </div>
          ))
        : Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-[104px] animate-pulse rounded-lg border border-border bg-surface" />
          ))}
    </section>
  )
}

/** Mobile summary card: "4 Open Issues · 12 Resolved" with a progress bar. */
export function SummaryCard({ stats }: { stats?: IssueStats }) {
  return (
    <section aria-label="Summary" className="rounded-xl border border-border bg-surface p-4 shadow-card">
      <p className="text-base font-semibold">
        {stats ? (
          <>
            {stats.open} Open Issues <span className="text-muted">·</span> {stats.resolved} Resolved
          </>
        ) : (
          'Loading…'
        )}
      </p>
      <Bar value={stats ? rate(stats) : 0} color="var(--success)" />
    </section>
  )
}
