import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { UserProfile, UserGoals } from '../api/types'

export interface ProfileInput {
  age: number
  sex: string
  height_cm: number
  weight_kg: number
  activity_level: string
  goal_type: string
}

interface GoalsInput {
  daily_calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => apiFetch<UserProfile | null>('/api/profile'),
    staleTime: 60 * 1000,
  })
}

export function useGoals() {
  return useQuery({
    queryKey: ['goals'],
    queryFn: () => apiFetch<UserGoals>('/api/goals'),
    staleTime: 60 * 1000,
  })
}

export function useSaveProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ProfileInput) =>
      apiFetch<{ profile: UserProfile; goals: UserGoals }>('/api/profile', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}

export function useUpdateGoals() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: GoalsInput) =>
      apiFetch<UserGoals>('/api/goals', {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}
