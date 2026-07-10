import { create } from 'zustand'
import type { FoodEntry, FoodPreset, MealType } from '../api/types'

interface EntryFormState {
  open: boolean
  editingEntry: FoodEntry | null
  prefillPreset: FoodPreset | null
  date: string
  defaultMealType: MealType | null

  openForCreate: (date: string, mealType?: MealType | null) => void
  openForEdit: (entry: FoodEntry) => void
  prefillFromPreset: (preset: FoodPreset, date: string, mealType?: MealType | null) => void
  close: () => void
}

export const useEntryFormStore = create<EntryFormState>((set) => ({
  open: false,
  editingEntry: null,
  prefillPreset: null,
  date: '',
  defaultMealType: null,

  openForCreate: (date, mealType = null) =>
    set({ open: true, editingEntry: null, prefillPreset: null, date, defaultMealType: mealType }),
  openForEdit: (entry) =>
    set({ open: true, editingEntry: entry, prefillPreset: null, date: entry.date, defaultMealType: null }),
  prefillFromPreset: (preset, date, mealType = null) =>
    set({ open: true, editingEntry: null, prefillPreset: preset, date, defaultMealType: mealType }),
  close: () =>
    set({ open: false, editingEntry: null, prefillPreset: null, date: '', defaultMealType: null }),
}))
