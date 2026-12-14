import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { api, unwrap } from '../../../api/client'

export const PERIODS = [7, 30, 90] as const
export type PeriodDays = (typeof PERIODS)[number]

export type AnalyticsFilters = { days: PeriodDays; categoryId: number | null }

/** Analytics filters live in the URL (?days=30&category=2). */
export function useAnalyticsFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<AnalyticsFilters>(() => {
    const days = Number(params.get('days'))
    const category = Number(params.get('category'))
    return {
      days: (PERIODS as readonly number[]).includes(days) ? (days as PeriodDays) : 30,
      categoryId: Number.isInteger(category) && category > 0 ? category : null,
    }
  }, [params])

  const setFilters = useCallback(
    (patch: Partial<AnalyticsFilters>) =>
      setParams((current) => {
        const next = new URLSearchParams(current)
        if ('days' in patch) next.set('days', String(patch.days))
        if ('categoryId' in patch) {
          if (patch.categoryId) next.set('category', String(patch.categoryId))
          else next.delete('category')
        }
        return next
      }),
    [setParams],
  )

  return { filters, setFilters }
}

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function useAnalytics(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: ['analytics', filters, timeZone],
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/analytics', {
          signal,
          params: {
            query: {
              days: filters.days,
              categoryId: filters.categoryId ?? undefined,
              timeZone,
            },
          },
        }),
      ),
    placeholderData: keepPreviousData,
  })
}
