import { useState, useEffect, type FormEvent } from 'react'
import { useEntryFormStore } from '../store/entryFormStore'
import { useCreateEntry, useUpdateEntry } from '../hooks/useEntryMutations'
import { useCreatePreset } from '../hooks/usePresets'
import { MEAL_TYPES, MEAL_LABELS } from '../api/types'
import type { MealType } from '../api/types'

function emptyForm(date: string) {
  return {
    name: '',
    weight_g: '',
    meal_type: 'breakfast',
    time: '12:00',
    date,
    calories_per_100g: '',
    protein_per_100g: '',
    carbs_per_100g: '',
    fat_per_100g: '',
  }
}

export default function EntryFormScreen() {
  const { open, editingEntry, prefillPreset, date, close } = useEntryFormStore()
  const createMutation = useCreateEntry()
  const updateMutation = useUpdateEntry()
  const createPresetMutation = useCreatePreset()
  const [form, setForm] = useState(emptyForm(date))
  const [saveAsPreset, setSaveAsPreset] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      if (editingEntry) {
        setForm({
          name: editingEntry.name,
          weight_g: String(editingEntry.weight_g),
          meal_type: editingEntry.meal_type,
          time: editingEntry.time?.slice(0, 5) || '12:00',
          date: editingEntry.date,
          calories_per_100g: editingEntry.calories_per_100g != null ? String(editingEntry.calories_per_100g) : '',
          protein_per_100g: editingEntry.protein_per_100g != null ? String(editingEntry.protein_per_100g) : '',
          carbs_per_100g: editingEntry.carbs_per_100g != null ? String(editingEntry.carbs_per_100g) : '',
          fat_per_100g: editingEntry.fat_per_100g != null ? String(editingEntry.fat_per_100g) : '',
        })
      } else if (prefillPreset) {
        setForm({
          ...emptyForm(date),
          name: prefillPreset.name,
          calories_per_100g: prefillPreset.calories_per_100g != null ? String(prefillPreset.calories_per_100g) : '',
          protein_per_100g: prefillPreset.protein_per_100g != null ? String(prefillPreset.protein_per_100g) : '',
          carbs_per_100g: prefillPreset.carbs_per_100g != null ? String(prefillPreset.carbs_per_100g) : '',
          fat_per_100g: prefillPreset.fat_per_100g != null ? String(prefillPreset.fat_per_100g) : '',
        })
      } else {
        setForm(emptyForm(date))
      }
      setError('')
    }
  }, [open, editingEntry, prefillPreset, date])

  if (!open) return null

  const isLoading = createMutation.isPending || updateMutation.isPending

  const updateField = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const toNumberOrNull = (v: string) => {
    if (v === '') return null
    const n = Number(v)
    return isNaN(n) ? null : n
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const body = {
      name: form.name,
      weight_g: Number(form.weight_g) || 0,
      meal_type: form.meal_type,
      time: form.time,
      date: form.date,
      calories_per_100g: toNumberOrNull(form.calories_per_100g),
      protein_per_100g: toNumberOrNull(form.protein_per_100g),
      carbs_per_100g: toNumberOrNull(form.carbs_per_100g),
      fat_per_100g: toNumberOrNull(form.fat_per_100g),
    }

    if (!body.name.trim() || (body.weight_g ?? 0) <= 0) {
      setError('Name and weight are required')
      return
    }

    try {
      if (editingEntry) {
        await updateMutation.mutateAsync({ id: editingEntry.id, ...body })
      } else {
        const createPromise = createMutation.mutateAsync(body)
        if (saveAsPreset) {
          await Promise.all([
            createPromise,
            createPresetMutation.mutateAsync({
              name: form.name,
              calories_per_100g: body.calories_per_100g,
              protein_per_100g: body.protein_per_100g,
              carbs_per_100g: body.carbs_per_100g,
              fat_per_100g: body.fat_per_100g,
            }),
          ])
        } else {
          await createPromise
        }
      }
      close()
    } catch {
      setError('Failed to save entry')
    }
  }

  return (
   <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-[90] pb-[120px] sm:pb-0">
      <div className="bg-white w-full max-w-md rounded-xl sm:rounded-xl max-h-[90vh] sm:max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">
            {editingEntry ? 'Edit Entry' : prefillPreset ? 'Add from Preset' : 'Add Entry'}
          </h2>
          <button onClick={close} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Food name"
            value={form.name}
            onChange={updateField('name')}
            className="w-full border rounded px-3 py-2"
            required
            autoFocus
          />

          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Weight (g)"
              value={form.weight_g}
              onChange={updateField('weight_g')}
              className="flex-1 border rounded px-3 py-2"
              min="0"
              required
            />
            <select
              value={form.meal_type}
              onChange={updateField('meal_type')}
              className="border rounded px-3 py-2"
            >
              {MEAL_TYPES.map((t: MealType) => (
                <option key={t} value={t}>{MEAL_LABELS[t]}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <input
              type="date"
              value={form.date}
              onChange={updateField('date')}
              className="flex-1 border rounded px-3 py-2"
            />
            <input
              type="time"
              value={form.time}
              onChange={updateField('time')}
              className="flex-1 border rounded px-3 py-2"
            />
          </div>

          <fieldset className="border rounded p-3">
            <legend className="text-sm text-gray-500 px-1">Per 100g (optional)</legend>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Calories" value={form.calories_per_100g} onChange={updateField('calories_per_100g')} className="border rounded px-2 py-1.5 text-sm" min="0" />
              <input type="number" placeholder="Protein (g)" value={form.protein_per_100g} onChange={updateField('protein_per_100g')} className="border rounded px-2 py-1.5 text-sm" min="0" />
              <input type="number" placeholder="Carbs (g)" value={form.carbs_per_100g} onChange={updateField('carbs_per_100g')} className="border rounded px-2 py-1.5 text-sm" min="0" />
              <input type="number" placeholder="Fat (g)" value={form.fat_per_100g} onChange={updateField('fat_per_100g')} className="border rounded px-2 py-1.5 text-sm" min="0" />
            </div>
          </fieldset>

          {!editingEntry && (
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={saveAsPreset}
                onChange={(e) => setSaveAsPreset(e.target.checked)}
                className="rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
              />
              Save as preset
            </label>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-500 text-white py-2 rounded hover:bg-emerald-600 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : editingEntry ? 'Update Entry' : 'Add Entry'}
          </button>
        </form>
      </div>
    </div>
  )
}
