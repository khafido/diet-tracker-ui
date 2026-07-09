import { useState, useEffect, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { useProfile, useSaveProfile, useUpdateGoals, useGoals } from '@/hooks/useGoals'
import type { ProfileInput } from '@/hooks/useGoals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'active', label: 'Active' },
  { value: 'very_active', label: 'Very Active' },
]

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Cut', color: 'text-rose-600 border-rose-200 hover:bg-rose-50' },
  { value: 'maintain', label: 'Maintain', color: 'text-emerald-600 border-emerald-200 hover:bg-emerald-50' },
  { value: 'bulk', label: 'Bulk', color: 'text-blue-600 border-blue-200 hover:bg-blue-50' },
] as const

export default function GoalsScreen() {
  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: goals, isLoading: goalsLoading } = useGoals()
  const saveProfile = useSaveProfile()
  const updateGoals = useUpdateGoals()

  const [profileForm, setProfileForm] = useState({
    age: '',
    sex: 'male' as 'male' | 'female',
    height_cm: '',
    weight_kg: '',
    activity_level: 'sedentary',
    goal_type: 'maintain' as 'cut' | 'maintain' | 'bulk',
  })

  const [goalsForm, setGoalsForm] = useState({
    daily_calories: '',
    protein: '',
    carbs: '',
    fat: '',
  })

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

  const updateProfileField = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setProfileForm((f) => ({ ...f, [field]: e.target.value }))

  const updateGoalsField = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setGoalsForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()

    const input: ProfileInput = {
      age: Number(profileForm.age) || 0,
      sex: profileForm.sex,
      height_cm: Number(profileForm.height_cm) || 0,
      weight_kg: Number(profileForm.weight_kg) || 0,
      activity_level: profileForm.activity_level,
      goal_type: profileForm.goal_type,
    }

    if (input.age <= 0 || input.height_cm <= 0 || input.weight_kg <= 0) {
      toast.error('Age, height, and weight are required')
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
      toast.success('Profile saved and targets computed!')
    } catch {
      toast.error('Failed to save profile')
    }
  }

  const handleSaveGoals = async (e: FormEvent) => {
    e.preventDefault()

    try {
      await updateGoals.mutateAsync({
        daily_calories: goalsForm.daily_calories ? Number(goalsForm.daily_calories) : null,
        protein: goalsForm.protein ? Number(goalsForm.protein) : null,
        carbs: goalsForm.carbs ? Number(goalsForm.carbs) : null,
        fat: goalsForm.fat ? Number(goalsForm.fat) : null,
      })
      toast.success('Targets saved!')
    } catch {
      toast.error('Failed to save targets')
    }
  }

  const isLoading = profileLoading || goalsLoading

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b px-4 py-3 bg-card">
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="max-w-lg mx-auto p-4 space-y-4 pb-24">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b px-4 py-3 bg-card">
        <h1 className="text-lg font-bold">Goals</h1>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-4 pb-24">
        {/* TDEE Form */}
        <Card>
          <CardHeader>
            <CardTitle>TDEE Calculator</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" value={profileForm.age} onChange={updateProfileField('age')} min="0" required />
                </div>
                <div className="space-y-1.5">
                  <Label>Sex</Label>
                  <div className="flex rounded-md border overflow-hidden">
                    {(['male', 'female'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setProfileForm((f) => ({ ...f, sex: s }))}
                        className={cn(
                          'flex-1 py-2 text-sm capitalize transition-colors',
                          profileForm.sex === s
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-background hover:bg-muted'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input id="height" type="number" value={profileForm.height_cm} onChange={updateProfileField('height_cm')} min="0" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input id="weight" type="number" value={profileForm.weight_kg} onChange={updateProfileField('weight_kg')} min="0" required />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activity">Activity Level</Label>
                <Select
                  value={profileForm.activity_level}
                  onValueChange={(v) => setProfileForm((f) => ({ ...f, activity_level: v }))}
                >
                  <SelectTrigger id="activity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Goal</Label>
                <div className="flex gap-2">
                  {GOAL_OPTIONS.map((o) => (
                    <Button
                      key={o.value}
                      type="button"
                      variant="outline"
                      className={cn(
                        'flex-1',
                        profileForm.goal_type === o.value && o.color
                      )}
                      onClick={() => setProfileForm((f) => ({ ...f, goal_type: o.value }))}
                    >
                      {o.label}
                    </Button>
                  ))}
                </div>
              </div>

              <Button type="submit" disabled={saveProfile.isPending} className="w-full">
                {saveProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Calculate Targets
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Goals Override */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Targets</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveGoals} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="calories">Calories</Label>
                  <Input id="calories" type="number" value={goalsForm.daily_calories} onChange={updateGoalsField('daily_calories')} min="0" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="protein">Protein (g)</Label>
                  <Input id="protein" type="number" value={goalsForm.protein} onChange={updateGoalsField('protein')} min="0" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="carbs">Carbs (g)</Label>
                  <Input id="carbs" type="number" value={goalsForm.carbs} onChange={updateGoalsField('carbs')} min="0" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fat">Fat (g)</Label>
                  <Input id="fat" type="number" value={goalsForm.fat} onChange={updateGoalsField('fat')} min="0" />
                </div>
              </div>

              <Button type="submit" disabled={updateGoals.isPending} className="w-full">
                {updateGoals.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Targets
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
