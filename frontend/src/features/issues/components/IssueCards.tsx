import { CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import type { Issue } from '../../../api/client'
import { PriorityBadge, StatusBadge } from '../../../components/ui/Badge'
import { cn } from '../../../lib/cn'
import { timeAgo, useNow } from '../../../lib/time'
import { useResolveIssue } from '../hooks/mutations'

/** Card list: the mobile list, and the narrow list beside the detail pane on desktop. */
export function IssueCards({
  issues,
  selectedId,
  searchString,
}: {
  issues: Issue[]
  selectedId: number | null
  searchString: string
}) {
  const now = useNow()
  const resolve = useResolveIssue()

  return (
    <ul className="space-y-3">
      {issues.map((issue) => {
        const resolved = issue.status === 'Resolved'
        const selected = issue.id === selectedId
        return (
          <li
            key={issue.id}
            className={cn(
              'relative flex items-start gap-3 rounded-xl border bg-surface p-4 shadow-card',
              selected ? 'border-primary ring-1 ring-primary' : 'border-border',
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-muted">
                Issue #{issue.id} · {issue.categoryName}
              </p>
              <Link
                to={`/issues/${issue.id}${searchString}`}
                aria-current={selected ? 'true' : undefined}
                className="mt-1 block text-base leading-snug font-semibold after:absolute after:inset-0 after:content-['']"
              >
                {issue.title}
              </Link>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusBadge status={issue.status} />
                <PriorityBadge priority={issue.priority} />
              </div>
              <p className="mt-2 text-xs text-muted">
                {resolved && issue.resolvedAt ? (
                  <>
                    Resolved <time dateTime={issue.resolvedAt}>{timeAgo(issue.resolvedAt, now)}</time>
                  </>
                ) : (
                  <>
                    Reported <time dateTime={issue.createdAt}>{timeAgo(issue.createdAt, now)}</time>
                  </>
                )}
              </p>
            </div>

            {resolved ? (
              <CircleCheck className="size-8 shrink-0 fill-success text-surface" aria-label="Resolved" />
            ) : (
              <button
                type="button"
                onClick={() => resolve.mutate(issue)}
                aria-label={`Mark issue #${issue.id} as resolved`}
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-md text-muted hover:text-success"
              >
                <span className="size-7 rounded-md border-2 border-current" aria-hidden />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
