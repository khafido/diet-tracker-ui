import { useQueries } from '@tanstack/react-query'
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
} from 'date-fns'
import { apiFetch } from '../api/client'
import type { FoodEntry } from '../api/types'

function computeTotals(entries: FoodEntry[]) {
  return {
    calories: entries.reduce((sum, e) => sum + e.calories, 0),
    count: entries.length,
  }
}

export interface DaySummary {
  date: string
  calories: number
  count: number
}

export function useHistory(range: 'week' | 'month', anchorDate: Date): { days: DaySummary[]; isLoading: boolean } {
  const days =
    range === 'week'
      ? eachDayOfInterval({
          start: startOfWeek(anchorDate, { weekStartsOn: 1 }),
          end: endOfWeek(anchorDate, { weekStartsOn: 1 }),
        })
      : eachDayOfInterval({
          start: startOfMonth(anchorDate),
          end: endOfMonth(anchorDate),
        })

  const queries = useQueries({
    queries: days.map((d) => ({
      queryKey: ['history-entries', format(d, 'yyyy-MM-dd')],
      queryFn: () => apiFetch<FoodEntry[]>(`/api/entries?date=${format(d, 'yyyy-MM-dd')}`),
      staleTime: 60 * 1000,
    })),
  })

  const isLoading = queries.some((q) => q.isLoading)

  const results: DaySummary[] = days.map((d, i) => ({
    date: format(d, 'yyyy-MM-dd'),
    ...computeTotals(queries[i]?.data ?? []),
  }))

  return { days: results, isLoading }
}
