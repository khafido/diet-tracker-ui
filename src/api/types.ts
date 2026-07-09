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

export interface GlobalFoodPreset {
  id: number
  name: string
  category: string | null
  calories_per_100g: number | null
  protein_per_100g: number | null
  carbs_per_100g: number | null
  fat_per_100g: number | null
  user_id: number | 0
}

export interface UserProfile {
  id: number
  user_id: number
  age: number
  sex: 'male' | 'female'
  height_cm: number
  weight_kg: number
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  goal_type: 'cut' | 'maintain' | 'bulk'
  updated_at: string
}

export type MealType = FoodEntry['meal_type']

export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'] as const

export interface WeightEntry {
  id: number
  user_id: number
  date: string
  weight_kg: number
  created_at: string
}

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}
