import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { FoodPreset, GlobalFoodPreset } from '../api/types'

export function usePresets() {
  return useQuery({
    queryKey: ['presets'],
    queryFn: () => apiFetch<FoodPreset[]>('/api/presets'),
    staleTime: 5 * 60 * 1000,
  })
}

export function useGlobalPresets() {
  return useQuery({
    queryKey: ['global-presets'],
    queryFn: () => apiFetch<GlobalFoodPreset[]>('/api/global-presets'),
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreatePreset() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: {
      name: string
      calories_per_100g: number | null
      protein_per_100g: number | null
      carbs_per_100g: number | null
      fat_per_100g: number | null
    }) =>
      apiFetch<FoodPreset>('/api/presets', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presets'] })
    },
  })
}

export function useUpdatePreset() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: number
      name: string
      calories_per_100g: number | null
      protein_per_100g: number | null
      carbs_per_100g: number | null
      fat_per_100g: number | null
    }) =>
      apiFetch<FoodPreset>(`/api/presets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presets'] })
    },
  })
}

export function useDeletePreset() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`/api/presets/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presets'] })
    },
  })
}
