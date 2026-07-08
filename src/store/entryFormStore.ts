import { create } from 'zustand'
import type { FoodEntry } from '../api/types'

export interface EntryFormData {
  name: string
  weight_g: string
  meal_type: string
  time: string
  date: string
  calories_per_100g: string
  protein_per_100g: string
  carbs_per_100g: string
  fat_per_100g: string
}

interface EntryFormState {
  open: boolean
  editingEntry: FoodEntry | null
  date: string

  openForCreate: (date: string) => void
  openForEdit: (entry: FoodEntry) => void
  close: () => void
}

export const useEntryFormStore = create<EntryFormState>((set) => ({
  open: false,
  editingEntry: null,
  date: '',

  openForCreate: (date) => set({ open: true, editingEntry: null, date }),
  openForEdit: (entry) => set({ open: true, editingEntry: entry, date: entry.date }),
  close: () => set({ open: false, editingEntry: null, date: '' }),
}))
