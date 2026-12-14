import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  api,
  unwrap,
  type CreateIssueRequest,
  type Issue,
  type IssuePage,
  type IssueStats,
} from '../../../api/client'
import { useToast } from '../../../components/ui/Toast'
import { issueKeys } from './queries'

export function useCreateIssue() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: async (body: CreateIssueRequest) => unwrap(await api.POST('/api/issues', { body })),
    onSuccess: (issue) => {
      queryClient.setQueryData(issueKeys.detail(issue.id), issue)
      toast({ title: `Issue #${issue.id} created` })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: issueKeys.lists })
      void queryClient.invalidateQueries({ queryKey: issueKeys.stats })
    },
  })
}

/** Resolves an issue optimistically: lists, detail and stats update before the server answers. */
export function useResolveIssue() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: async (issue: Issue) =>
      unwrap(await api.POST('/api/issues/{id}/resolve', { params: { path: { id: issue.id } } })),

    onMutate: async (issue) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: issueKeys.lists }),
        queryClient.cancelQueries({ queryKey: issueKeys.detail(issue.id) }),
        queryClient.cancelQueries({ queryKey: issueKeys.stats }),
      ])

      const snapshot = {
        lists: queryClient.getQueriesData<IssuePage>({ queryKey: issueKeys.lists }),
        detail: queryClient.getQueryData<Issue>(issueKeys.detail(issue.id)),
        stats: queryClient.getQueryData<IssueStats>(issueKeys.stats),
      }

      const resolvedAt = new Date().toISOString()
      const resolve = (i: Issue): Issue =>
        i.id === issue.id ? { ...i, status: 'Resolved', resolvedAt } : i

      queryClient.setQueriesData<IssuePage>({ queryKey: issueKeys.lists }, (page) =>
        page ? { ...page, items: page.items.map(resolve) } : page,
      )
      queryClient.setQueryData<Issue>(issueKeys.detail(issue.id), (detail) =>
        detail ? resolve(detail) : detail,
      )
      if (issue.status === 'Open') {
        const key = issue.priority.toLowerCase() as keyof IssueStats['openByPriority']
        queryClient.setQueryData<IssueStats>(issueKeys.stats, (stats) =>
          stats
            ? {
                ...stats,
                open: stats.open - 1,
                resolved: stats.resolved + 1,
                openByPriority: { ...stats.openByPriority, [key]: stats.openByPriority[key] - 1 },
              }
            : stats,
        )
      }

      return snapshot
    },

    onError: (_error, issue, snapshot) => {
      if (snapshot) {
        snapshot.lists.forEach(([key, data]) => queryClient.setQueryData(key, data))
        queryClient.setQueryData(issueKeys.detail(issue.id), snapshot.detail)
        queryClient.setQueryData(issueKeys.stats, snapshot.stats)
      }
      toast({ title: `Could not resolve issue #${issue.id}. Please try again.`, variant: 'error' })
    },

    onSuccess: (issue) => {
      queryClient.setQueryData(issueKeys.detail(issue.id), issue)
      toast({ title: `Issue #${issue.id} marked as resolved` })
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: issueKeys.lists })
      void queryClient.invalidateQueries({ queryKey: issueKeys.stats })
    },
  })
}
