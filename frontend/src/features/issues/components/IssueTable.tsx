import { Link } from 'react-router'
import type { Issue } from '../../../api/client'
import { buttonClass } from '../../../components/ui/buttonClass'
import { PriorityBadge, StatusBadge } from '../../../components/ui/Badge'
import { timeAgo, useNow } from '../../../lib/time'
import { ResolveButton } from './ResolveButton'

/** Desktop issue table. */
export function IssueTable({ issues, searchString }: { issues: Issue[]; searchString: string }) {
  const now = useNow()
  const th = 'px-4 py-3 text-left whitespace-nowrap text-[11px] font-semibold tracking-wider text-muted uppercase'

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-muted">
          <tr>
            <th scope="col" className={th}>
              Issue ID
            </th>
            <th scope="col" className={th}>
              Title
            </th>
            <th scope="col" className={th}>
              Priority
            </th>
            <th scope="col" className={th}>
              Status
            </th>
            <th scope="col" className={th}>
              Category
            </th>
            <th scope="col" className={th}>
              Reported
            </th>
            <th scope="col" className={th}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {issues.map((issue) => (
            <tr key={issue.id} className="hover:bg-surface-muted/60">
              <td className="px-4 py-3 font-medium text-muted tabular-nums">#{issue.id}</td>
              <td className="max-w-[360px] px-4 py-3">
                <Link
                  to={`/issues/${issue.id}${searchString}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {issue.title}
                </Link>
              </td>
              <td className="px-4 py-3">
                <PriorityBadge priority={issue.priority} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={issue.status} />
              </td>
              <td className="px-4 py-3 text-muted">{issue.categoryName}</td>
              <td className="px-4 py-3 whitespace-nowrap text-muted">
                <time dateTime={issue.createdAt}>{timeAgo(issue.createdAt, now)}</time>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  {issue.status === 'Open' && <ResolveButton issue={issue} />}
                  <Link
                    to={`/issues/${issue.id}${searchString}`}
                    className={buttonClass('outline', 'sm')}
                    aria-label={`View details of issue #${issue.id}`}
                  >
                    View Details
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
