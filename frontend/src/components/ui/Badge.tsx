import { Check } from 'lucide-react'
import type { IssueStatus, Priority } from '../../api/client'
import { cn } from '../../lib/cn'

const base = 'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold tracking-wide uppercase'

export function StatusBadge({ status }: { status: IssueStatus }) {
  const resolved = status === 'Resolved'
  return (
    <span
      className={cn(base)}
      style={{
        background: `var(--badge-${resolved ? 'resolved' : 'open'}-bg)`,
        color: `var(--badge-${resolved ? 'resolved' : 'open'}-fg)`,
      }}
    >
      {resolved && <Check className="size-3" strokeWidth={3} aria-hidden />}
      {status}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const key = priority.toLowerCase()
  return (
    <span className={base} style={{ background: `var(--badge-${key}-bg)`, color: `var(--badge-${key}-fg)` }}>
      {priority}
    </span>
  )
}

export function PriorityDot({ priority }: { priority: Priority }) {
  return (
    <span
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ background: `var(--dot-${priority.toLowerCase()})` }}
      aria-hidden
    />
  )
}
