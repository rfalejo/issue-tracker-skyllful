import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { IssueStatus, Priority } from '../../../api/client'

export type StatusFilter = 'all' | 'open' | 'resolved'

export type IssueFilters = {
  status: StatusFilter
  priority: Priority | null
  categoryId: number | null
  search: string
  page: number
}

const PRIORITY_PARAMS: Record<string, Priority> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/** Filters live in the URL (?status=open&priority=high&category=2&q=sync&page=2). */
export function useIssueFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<IssueFilters>(() => {
    const status = params.get('status')
    const category = Number(params.get('category'))
    const page = Number(params.get('page'))
    return {
      status: status === 'open' || status === 'resolved' ? status : 'all',
      priority: PRIORITY_PARAMS[params.get('priority') ?? ''] ?? null,
      categoryId: Number.isInteger(category) && category > 0 ? category : null,
      search: params.get('q') ?? '',
      page: Number.isInteger(page) && page > 1 ? page : 1,
    }
  }, [params])

  /** Updates some filters. Any change other than the page goes back to page 1. */
  const setFilters = useCallback(
    (patch: Partial<IssueFilters>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          const set = (key: string, value: string | null) => (value ? next.set(key, value) : next.delete(key))

          if ('status' in patch) set('status', patch.status === 'all' ? null : (patch.status ?? null))
          if ('priority' in patch) set('priority', patch.priority?.toLowerCase() ?? null)
          if ('categoryId' in patch) set('category', patch.categoryId ? String(patch.categoryId) : null)
          if ('search' in patch) set('q', patch.search?.trim() || null)
          set('page', 'page' in patch && patch.page && patch.page > 1 ? String(patch.page) : null)
          return next
        },
        { replace: 'search' in patch },
      )
    },
    [setParams],
  )

  return { filters, setFilters, searchString: params.toString() ? `?${params}` : '' }
}

export function toApiStatus(status: StatusFilter): IssueStatus | undefined {
  return status === 'open' ? 'Open' : status === 'resolved' ? 'Resolved' : undefined
}

export function hasActiveFilters(filters: IssueFilters) {
  return filters.priority !== null || filters.categoryId !== null || filters.search !== ''
}
