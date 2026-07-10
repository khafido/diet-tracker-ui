import { useQueries, useQuery } from '@tanstack/react-query'
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
} from 'date-fns'
import { apiFetch } from '../api/client'
import type { FoodEntry, WeightEntry } from '../api/types'

function computeTotals(entries: FoodEntry[]) {
  console.log('Computing totals for entries:', entries);
  console.log('Total calories:', entries.reduce((sum, e) => Number(sum) + Number(e.calories), 0));
  return {
    calories: entries.reduce((sum, e) => sum + e.calories, 0),
    count: entries.length,
  }
}

export interface DaySummary {
  date: string
  calories: number
  count: number
  weight_kg: number | null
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

  const from = format(days[0], 'yyyy-MM-dd')
  const to = format(days[days.length - 1], 'yyyy-MM-dd')

  const entriesQueries = useQueries({
    queries: days.map((d) => ({
      queryKey: ['history-entries', format(d, 'yyyy-MM-dd')],
      queryFn: () => apiFetch<FoodEntry[]>(`/api/entries?date=${format(d, 'yyyy-MM-dd')}`),
      staleTime: 60 * 1000,
    })),
  })

  const weightQuery = useQuery({
    queryKey: ['weight-entries', from, to],
    queryFn: () => apiFetch<WeightEntry[]>(`/api/weights?from=${from}&to=${to}`),
    staleTime: 60 * 1000,
  })

  const weightByDate = new Map((weightQuery.data ?? []).map((w) => [w.date, w.weight_kg]))
  const isLoading = entriesQueries.some((q) => q.isLoading) || weightQuery.isLoading

  console.log({ entriesQueries })
  const results: DaySummary[] = days.map((d, i) => {
    const dateStr = format(d, 'yyyy-MM-dd')
    return {
      date: dateStr,
      ...computeTotals(entriesQueries[i]?.data ?? []),
      weight_kg: weightByDate.get(dateStr) ?? null,
    }
  })

  return { days: results, isLoading }
}
