import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../../../api/client'
import { toApiStatus, type IssueFilters } from './useIssueFilters'

export const PAGE_SIZE = 20

export const issueKeys = {
  lists: ['issues'] as const,
  list: (filters: IssueFilters) => ['issues', filters] as const,
  detail: (id: number) => ['issue', id] as const,
  stats: ['stats'] as const,
  categories: ['categories'] as const,
}

export function useIssues(filters: IssueFilters) {
  return useQuery({
    queryKey: issueKeys.list(filters),
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/issues', {
          signal,
          params: {
            query: {
              status: toApiStatus(filters.status),
              priority: filters.priority ?? undefined,
              categoryId: filters.categoryId ?? undefined,
              search: filters.search || undefined,
              page: filters.page,
              pageSize: PAGE_SIZE,
            },
          },
        }),
      ),
    placeholderData: keepPreviousData,
  })
}

export function useIssue(id: number | null) {
  return useQuery({
    queryKey: issueKeys.detail(id ?? 0),
    queryFn:
      id === null
        ? skipToken
        : async ({ signal }) => unwrap(await api.GET('/api/issues/{id}', { signal, params: { path: { id } } })),
    retry: false,
  })
}

export function useIssueStats() {
  return useQuery({
    queryKey: issueKeys.stats,
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/issues/stats', { signal })),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: issueKeys.categories,
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/categories', { signal })),
    staleTime: Infinity,
  })
}
