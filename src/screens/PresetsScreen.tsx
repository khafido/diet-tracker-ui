import { usePresets, useDeletePreset } from '../hooks/usePresets'
import { useEntryFormStore } from '../store/entryFormStore'
import { format } from 'date-fns'

export default function PresetsScreen() {
  const { data: presets, isLoading } = usePresets()
  const deletePreset = useDeletePreset()
  const prefillFromPreset = useEntryFormStore((s) => s.prefillFromPreset)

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
          presets.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-lg shadow p-4 flex items-center justify-between"
            >
              <button
                onClick={() =>
                  prefillFromPreset(p, format(new Date(), 'yyyy-MM-dd'))
                }
                className="text-left flex-1"
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-gray-500 space-x-2 mt-0.5">
                  {p.calories_per_100g != null && (
                    <span>{p.calories_per_100g} cal</span>
                  )}
                  {p.protein_per_100g != null && (
                    <span>P:{p.protein_per_100g}g</span>
                  )}
                  {p.carbs_per_100g != null && (
                    <span>C:{p.carbs_per_100g}g</span>
                  )}
                  {p.fat_per_100g != null && (
                    <span>F:{p.fat_per_100g}g</span>
                  )}
                </div>
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete preset "${p.name}"?`)) {
                    deletePreset.mutate(p.id)
                  }
                }}
                className="text-red-500 hover:text-red-700 text-xs ml-3"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
