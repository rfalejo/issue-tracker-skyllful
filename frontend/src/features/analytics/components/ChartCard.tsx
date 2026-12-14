import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

/** Card around a chart, with an optional "View as table" disclosure for the same numbers. */
export function ChartCard({
  title,
  subtitle,
  legend,
  table,
  className,
  dimmed,
  children,
}: {
  title: string
  subtitle?: string
  legend?: ReactNode
  table?: ReactNode
  className?: string
  dimmed?: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className={cn('flex flex-col rounded-xl border border-border bg-surface p-5 shadow-card', className)}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
        </div>
        {legend}
      </div>
      <div className={cn('relative flex-1 transition-opacity', dimmed && 'opacity-60')}>{children}</div>
      {table && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-muted hover:text-fg">View as table</summary>
          <div className="mt-3 max-h-72 overflow-auto">{table}</div>
        </details>
      )}
    </section>
  )
}

export function DataTable({ head, rows }: { head: string[]; rows: Array<Array<string | number>> }) {
  return (
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="border-b border-border text-left text-muted">
          {head.map((h, i) => (
            <th key={h} scope="col" className={cn('py-1.5 font-medium', i > 0 && 'text-right')}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={String(row[0])} className="border-b border-border/60">
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row" className="py-1.5 text-left font-normal">
                  {cell}
                </th>
              ) : (
                <td key={i} className="py-1.5 text-right">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Legend entry: a line key for lines, a square key for bars. */
export function LegendItem({ color, label, kind }: { color: string; label: string; kind: 'line' | 'bar' }) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted">
      <span
        aria-hidden
        className={kind === 'line' ? 'h-0.5 w-4 rounded-full' : 'size-3 rounded-[3px]'}
        style={{ background: color }}
      />
      {label}
    </span>
  )
}

/** Chart colours, from the design tokens. Created/open = blue, resolved = green (as in the badges). */
export const SERIES = {
  created: 'var(--primary)',
  open: 'var(--primary)',
  resolved: 'var(--success)',
  track: 'var(--border)',
} as const
