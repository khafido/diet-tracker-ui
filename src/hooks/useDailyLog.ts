import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { FoodEntry, UserGoals, WeightEntry } from '../api/types'

export function useDailyLog(date: string) {
  const entriesQuery = useQuery({
    queryKey: ['entries', date],
    queryFn: () => apiFetch<FoodEntry[]>(`/api/entries?date=${date}`),
  })

  const goalsQuery = useQuery({
    queryKey: ['goals'],
    queryFn: () => apiFetch<UserGoals>('/api/goals'),
    staleTime: 5 * 60 * 1000,
  })

  const weightQuery = useQuery({
    queryKey: ['weight', date],
    queryFn: () => apiFetch<WeightEntry | null>(`/api/weights?date=${date}`),
  })

  return {
    entries: entriesQuery.data ?? [],
    goals: goalsQuery.data ?? null,
    weight: weightQuery.data ?? null,
    isLoading: entriesQuery.isLoading || goalsQuery.isLoading,
    isError: entriesQuery.isError || goalsQuery.isError,
  }
}
