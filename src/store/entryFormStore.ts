import { create } from 'zustand'
import type { FoodEntry, FoodPreset } from '../api/types'

interface EntryFormState {
  open: boolean
  editingEntry: FoodEntry | null
  prefillPreset: FoodPreset | null
  date: string

  openForCreate: (date: string) => void
  openForEdit: (entry: FoodEntry) => void
  prefillFromPreset: (preset: FoodPreset, date: string) => void
  close: () => void
}

export const useEntryFormStore = create<EntryFormState>((set) => ({
  open: false,
  editingEntry: null,
  prefillPreset: null,
  date: '',

  openForCreate: (date) =>
    set({ open: true, editingEntry: null, prefillPreset: null, date }),
  openForEdit: (entry) =>
    set({ open: true, editingEntry: entry, prefillPreset: null, date: entry.date }),
  prefillFromPreset: (preset, date) =>
    set({ open: true, editingEntry: null, prefillPreset: preset, date }),
  close: () =>
    set({ open: false, editingEntry: null, prefillPreset: null, date: '' }),
}))
