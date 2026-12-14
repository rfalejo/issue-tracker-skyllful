import { ArrowLeft, X } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '../../../api/client'
import { PriorityBadge, StatusBadge } from '../../../components/ui/Badge'
import { formatDateTime, timeAgo, useNow } from '../../../lib/time'
import { useIssue } from '../hooks/queries'
import { ResolveButton } from './ResolveButton'

/** Split pane on desktop, full screen on mobile. */
export function IssueDetail({ id, backTo }: { id: number; backTo: string }) {
  const { data: issue, error, isPending } = useIssue(id)
  const now = useNow()

  const mobileHeader = (
    <div className="sticky top-0 z-10 -mx-4 mb-4 flex h-14 items-center border-b border-border bg-surface px-4 md:hidden">
      <Link to={backTo} className="flex items-center gap-2 text-base font-semibold">
        <ArrowLeft className="size-5" aria-hidden />
        Back to Issues
      </Link>
    </div>
  )

  if (isPending) {
    return (
      <section className="flex-1 px-4 md:px-0" aria-busy="true">
        {mobileHeader}
        <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
      </section>
    )
  }

  if (error || !issue) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <section className="flex-1 px-4 md:px-0">
        {mobileHeader}
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold">{notFound ? `Issue #${id} not found` : 'Could not load this issue'}</h2>
          <Link to={backTo} className="mt-3 inline-block font-semibold text-primary">
            Back to issues
          </Link>
        </div>
      </section>
    )
  }

  const open = issue.status === 'Open'

  return (
    <section aria-labelledby="issue-title" className="min-w-0 flex-1 px-4 md:sticky md:top-6 md:self-start md:px-0">
      {mobileHeader}
      <article className="rounded-xl border border-border bg-surface p-5 shadow-card md:p-6">
        <div className="mb-3 hidden items-center justify-between md:flex">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link to={backTo} className="text-primary hover:underline">
              Issues
            </Link>
            <span className="mx-1.5">/</span>
            <span>Issue #{issue.id}</span>
          </nav>
          <Link
            to={backTo}
            aria-label="Close details"
            className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted"
          >
            <X className="size-5" />
          </Link>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-muted md:hidden">Issue #{issue.id}</p>
            <h1 id="issue-title" className="text-[22px] leading-tight font-bold md:text-2xl">
              <span className="hidden md:inline">Issue #{issue.id}: </span>
              {issue.title}
            </h1>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>
          </div>
          {open && (
            <div className="hidden shrink-0 md:block">
              <ResolveButton issue={issue} size="md" className="uppercase" />
            </div>
          )}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-5 text-sm">
          <div>
            <dt className="text-muted">Category</dt>
            <dd className="mt-0.5 font-medium">{issue.categoryName}</dd>
          </div>
          <div>
            <dt className="text-muted">Priority</dt>
            <dd className="mt-0.5 font-medium">{issue.priority}</dd>
          </div>
          <div>
            <dt className="text-muted">Reported</dt>
            <dd className="mt-0.5 font-medium">
              <time dateTime={issue.createdAt} title={formatDateTime(issue.createdAt)}>
                {timeAgo(issue.createdAt, now)}
              </time>
            </dd>
          </div>
          <div>
            <dt className="text-muted">Resolved</dt>
            <dd className="mt-0.5 font-medium">
              {issue.resolvedAt ? (
                <time dateTime={issue.resolvedAt} title={formatDateTime(issue.resolvedAt)}>
                  {timeAgo(issue.resolvedAt, now)}
                </time>
              ) : (
                'Not yet'
              )}
            </dd>
          </div>
        </dl>

        <h2 className="mt-5 text-base font-semibold">Description</h2>
        <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-fg/90">
          {issue.description ?? <span className="text-muted">No description provided.</span>}
        </p>
      </article>

      {open && (
        <div className="fixed inset-x-0 bottom-[72px] z-30 border-t border-border bg-surface/95 p-4 backdrop-blur md:hidden">
          <ResolveButton issue={issue} size="lg" className="w-full uppercase" />
        </div>
      )}
    </section>
  )
}
