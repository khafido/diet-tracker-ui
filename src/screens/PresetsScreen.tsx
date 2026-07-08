import { useState } from 'react'
import { usePresets, useUpdatePreset, useDeletePreset } from '../hooks/usePresets'
import { useEntryFormStore } from '../store/entryFormStore'
import { format } from 'date-fns'
import type { FoodPreset } from '../api/types'

function PresetRow({
  preset,
  onEdit,
}: {
  preset: FoodPreset
  onEdit: (p: FoodPreset) => void
}) {
  const prefillFromPreset = useEntryFormStore((s) => s.prefillFromPreset)
  const deletePreset = useDeletePreset()

  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
      <button
        onClick={() => prefillFromPreset(preset, format(new Date(), 'yyyy-MM-dd'))}
        className="text-left flex-1 min-w-0"
      >
        <div className="font-medium truncate">{preset.name}</div>
        <div className="text-xs text-gray-500 space-x-2 mt-0.5">
          {preset.calories_per_100g != null && <span>{preset.calories_per_100g} cal</span>}
          {preset.protein_per_100g != null && <span>P:{preset.protein_per_100g}g</span>}
          {preset.carbs_per_100g != null && <span>C:{preset.carbs_per_100g}g</span>}
          {preset.fat_per_100g != null && <span>F:{preset.fat_per_100g}g</span>}
        </div>
      </button>

      <div className="flex items-center gap-1 ml-2 shrink-0">
        <button
          onClick={() => onEdit(preset)}
          className="text-blue-500 hover:text-blue-700 text-xs"
        >
          Edit
        </button>
        <button
          onClick={() => {
            if (confirm(`Delete preset "${preset.name}"?`)) {
              deletePreset.mutate(preset.id)
            }
          }}
          className="text-red-500 hover:text-red-700 text-xs"
        >
          Del
        </button>
      </div>
    </div>
  )
}

function EditPresetForm({
  preset,
  onCancel,
}: {
  preset: FoodPreset
  onCancel: () => void
}) {
  const updatePreset = useUpdatePreset()
  const [form, setForm] = useState({
    name: preset.name,
    calories_per_100g: preset.calories_per_100g != null ? String(preset.calories_per_100g) : '',
    protein_per_100g: preset.protein_per_100g != null ? String(preset.protein_per_100g) : '',
    carbs_per_100g: preset.carbs_per_100g != null ? String(preset.carbs_per_100g) : '',
    fat_per_100g: preset.fat_per_100g != null ? String(preset.fat_per_100g) : '',
  })

  const update = (f: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }))

  const toNumOrNull = (v: string) => {
    if (v === '') return null
    const n = Number(v)
    return isNaN(n) ? null : n
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    updatePreset.mutate({
      id: preset.id,
      name: form.name,
      calories_per_100g: toNumOrNull(form.calories_per_100g),
      protein_per_100g: toNumOrNull(form.protein_per_100g),
      carbs_per_100g: toNumOrNull(form.carbs_per_100g),
      fat_per_100g: toNumOrNull(form.fat_per_100g),
    })
    onCancel()
  }

  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-2 border-2 border-emerald-400">
      <input
        type="text"
        value={form.name}
        onChange={update('name')}
        className="w-full border rounded px-3 py-2 text-sm"
        placeholder="Name"
        autoFocus
      />
      <div className="grid grid-cols-2 gap-2">
        <input type="number" value={form.calories_per_100g} onChange={update('calories_per_100g')} placeholder="Calories" className="border rounded px-2 py-1.5 text-sm" min="0" />
        <input type="number" value={form.protein_per_100g} onChange={update('protein_per_100g')} placeholder="Protein (g)" className="border rounded px-2 py-1.5 text-sm" min="0" />
        <input type="number" value={form.carbs_per_100g} onChange={update('carbs_per_100g')} placeholder="Carbs (g)" className="border rounded px-2 py-1.5 text-sm" min="0" />
        <input type="number" value={form.fat_per_100g} onChange={update('fat_per_100g')} placeholder="Fat (g)" className="border rounded px-2 py-1.5 text-sm" min="0" />
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={updatePreset.isPending}
          className="flex-1 bg-emerald-500 text-white py-2 rounded text-sm hover:bg-emerald-600 disabled:opacity-50"
        >
          {updatePreset.isPending ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export default function PresetsScreen() {
  const { data: presets, isLoading } = usePresets()
  const [editingId, setEditingId] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <h1 className="text-lg font-bold">Presets</h1>
        <p className="text-sm text-gray-500">Tap to quick-add an entry</p>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-2">
        {isLoading ? (
          <p className="text-center text-gray-500 py-8">Loading...</p>
        ) : !presets || presets.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No presets yet</p>
        ) : (
          presets.map((p) =>
            editingId === p.id ? (
              <EditPresetForm
                key={p.id}
                preset={p}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <PresetRow
                key={p.id}
                preset={p}
                onEdit={(preset) => setEditingId(preset.id)}
              />
            ),
          )
        )}
      </div>
    </div>
  )
}
