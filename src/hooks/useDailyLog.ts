import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { FoodEntry, UserGoals } from '../api/types'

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

  return {
    entries: entriesQuery.data ?? [],
    goals: goalsQuery.data ?? null,
    isLoading: entriesQuery.isLoading || goalsQuery.isLoading,
    isError: entriesQuery.isError || goalsQuery.isError,
  }
}
