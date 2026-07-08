import { useState, useEffect, type FormEvent } from 'react'
import { useProfile, useSaveProfile, useUpdateGoals } from '../hooks/useGoals'
import type { ProfileInput } from '../hooks/useGoals'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { UserGoals } from '../api/types'

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'active', label: 'Active' },
  { value: 'very_active', label: 'Very Active' },
]

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Cut' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'bulk', label: 'Bulk' },
]

export default function GoalsScreen() {
  const { data: profile } = useProfile()
  const goalsQuery = useQuery({
    queryKey: ['goals'],
    queryFn: () => apiFetch<UserGoals>('/api/goals'),
    staleTime: 60 * 1000,
  })
  const saveProfile = useSaveProfile()
  const updateGoals = useUpdateGoals()

  const [profileForm, setProfileForm] = useState({
    age: '',
    sex: 'male',
    height_cm: '',
    weight_kg: '',
    activity_level: 'sedentary',
    goal_type: 'maintain',
  })

  const [goalsForm, setGoalsForm] = useState({
    daily_calories: '',
    protein: '',
    carbs: '',
    fat: '',
  })

  const [profileError, setProfileError] = useState('')
  const [goalsError, setGoalsError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState(false)

  useEffect(() => {
    if (profile) {
      setProfileForm({
        age: String(profile.age),
        sex: profile.sex,
        height_cm: String(profile.height_cm),
        weight_kg: String(profile.weight_kg),
        activity_level: profile.activity_level,
        goal_type: profile.goal_type,
      })
    }
  }, [profile])

  const goals = goalsQuery.data

  useEffect(() => {
    if (goals) {
      setGoalsForm({
        daily_calories: goals.daily_calories != null ? String(goals.daily_calories) : '',
        protein: goals.protein != null ? String(goals.protein) : '',
        carbs: goals.carbs != null ? String(goals.carbs) : '',
        fat: goals.fat != null ? String(goals.fat) : '',
      })
    }
  }, [goals])

  const updateProfileField = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setProfileForm((f) => ({ ...f, [field]: e.target.value }))

  const updateGoalsField = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setGoalsForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setProfileError('')
    setProfileSuccess(false)

    const input: ProfileInput = {
      age: Number(profileForm.age) || 0,
      sex: profileForm.sex,
      height_cm: Number(profileForm.height_cm) || 0,
      weight_kg: Number(profileForm.weight_kg) || 0,
      activity_level: profileForm.activity_level,
      goal_type: profileForm.goal_type,
    }

    if (input.age <= 0 || input.height_cm <= 0 || input.weight_kg <= 0) {
      setProfileError('Age, height, and weight are required')
      return
    }

    try {
      const result = await saveProfile.mutateAsync(input)
      if (result.goals) {
        setGoalsForm({
          daily_calories: result.goals.daily_calories != null ? String(Math.round(result.goals.daily_calories)) : '',
          protein: result.goals.protein != null ? String(Math.round(result.goals.protein)) : '',
          carbs: result.goals.carbs != null ? String(Math.round(result.goals.carbs)) : '',
          fat: result.goals.fat != null ? String(Math.round(result.goals.fat)) : '',
        })
      }
      setProfileSuccess(true)
    } catch {
      setProfileError('Failed to save profile')
    }
  }

  const handleSaveGoals = async (e: FormEvent) => {
    e.preventDefault()
    setGoalsError('')

    try {
      await updateGoals.mutateAsync({
        daily_calories: goalsForm.daily_calories ? Number(goalsForm.daily_calories) : null,
        protein: goalsForm.protein ? Number(goalsForm.protein) : null,
        carbs: goalsForm.carbs ? Number(goalsForm.carbs) : null,
        fat: goalsForm.fat ? Number(goalsForm.fat) : null,
      })
    } catch {
      setGoalsError('Failed to save goals')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <h1 className="text-lg font-bold">Goals</h1>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-4 pb-24">
        {/* TDEE Form */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-lg shadow p-4 space-y-3">
          <h2 className="font-semibold">TDEE Calculator</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-500">Age</label>
              <input type="number" value={profileForm.age} onChange={updateProfileField('age')} className="w-full border rounded px-3 py-2" min="0" required />
            </div>
            <div>
              <label className="text-sm text-gray-500">Sex</label>
              <select value={profileForm.sex} onChange={updateProfileField('sex')} className="w-full border rounded px-3 py-2">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-500">Height (cm)</label>
              <input type="number" value={profileForm.height_cm} onChange={updateProfileField('height_cm')} className="w-full border rounded px-3 py-2" min="0" required />
            </div>
            <div>
              <label className="text-sm text-gray-500">Weight (kg)</label>
              <input type="number" value={profileForm.weight_kg} onChange={updateProfileField('weight_kg')} className="w-full border rounded px-3 py-2" min="0" required />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-500">Activity Level</label>
            <select value={profileForm.activity_level} onChange={updateProfileField('activity_level')} className="w-full border rounded px-3 py-2">
              {ACTIVITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500">Goal</label>
            <select value={profileForm.goal_type} onChange={updateProfileField('goal_type')} className="w-full border rounded px-3 py-2">
              {GOAL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {profileError && <p className="text-red-600 text-sm">{profileError}</p>}
          {profileSuccess && <p className="text-emerald-600 text-sm">Profile saved and targets computed!</p>}

          <button type="submit" disabled={saveProfile.isPending} className="w-full bg-emerald-500 text-white py-2 rounded hover:bg-emerald-600 disabled:opacity-50">
            {saveProfile.isPending ? 'Calculating...' : 'Calculate Targets'}
          </button>
        </form>

        {/* Goals Override */}
        <form onSubmit={handleSaveGoals} className="bg-white rounded-lg shadow p-4 space-y-3">
          <h2 className="font-semibold">Daily Targets</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-500">Calories</label>
              <input type="number" value={goalsForm.daily_calories} onChange={updateGoalsField('daily_calories')} className="w-full border rounded px-3 py-2" min="0" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Protein (g)</label>
              <input type="number" value={goalsForm.protein} onChange={updateGoalsField('protein')} className="w-full border rounded px-3 py-2" min="0" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Carbs (g)</label>
              <input type="number" value={goalsForm.carbs} onChange={updateGoalsField('carbs')} className="w-full border rounded px-3 py-2" min="0" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Fat (g)</label>
              <input type="number" value={goalsForm.fat} onChange={updateGoalsField('fat')} className="w-full border rounded px-3 py-2" min="0" />
            </div>
          </div>

          {goalsError && <p className="text-red-600 text-sm">{goalsError}</p>}

          <button type="submit" disabled={updateGoals.isPending} className="w-full bg-emerald-500 text-white py-2 rounded hover:bg-emerald-600 disabled:opacity-50">
            {updateGoals.isPending ? 'Saving...' : 'Save Targets'}
          </button>
        </form>
      </div>
    </div>
  )
}
