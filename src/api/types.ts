export interface FoodEntry {
  id: number
  user_id: number
  date: string
  time: string
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  name: string
  weight_g: number
  calories_per_100g: number | null
  protein_per_100g: number | null
  carbs_per_100g: number | null
  fat_per_100g: number | null
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface UserGoals {
  id: number
  user_id: number
  daily_calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
}

export interface FoodPreset {
  id: number
  user_id: number
  name: string
  calories_per_100g: number | null
  protein_per_100g: number | null
  carbs_per_100g: number | null
  fat_per_100g: number | null
}

export type MealType = FoodEntry['meal_type']

export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'] as const

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}
