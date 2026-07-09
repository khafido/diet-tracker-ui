import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { WeightEntry } from '../api/types'

export function useWeightEntry(date: string) {
  return useQuery({
    queryKey: ['weight', date],
    queryFn: () => apiFetch<WeightEntry | null>(`/api/weights?date=${date}`),
  })
}

export function useWeightEntries(from: string, to: string) {
  return useQuery({
    queryKey: ['weight-entries', from, to],
    queryFn: () => apiFetch<WeightEntry[]>(`/api/weights?from=${from}&to=${to}`),
    staleTime: 60 * 1000,
  })
}

interface SaveWeightInput {
  date: string
  weight_kg: number
}

export function useSaveWeight() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SaveWeightInput) =>
      apiFetch<WeightEntry>('/api/weights', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['weight', variables.date] })
      queryClient.invalidateQueries({ queryKey: ['weight-entries'] })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}

export function useDeleteWeight() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id }: { id: number }) =>
      apiFetch<void>(`/api/weights/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weight'] })
      queryClient.invalidateQueries({ queryKey: ['weight-entries'] })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}
