import type { FoodEntry, MealType } from '../api/types'
import { MEAL_LABELS } from '../api/types'
import { useEntryFormStore } from '../store/entryFormStore'
import { useDeleteEntry } from '../hooks/useEntryMutations'
import { useCreatePreset } from '../hooks/usePresets'

interface MealSectionProps {
  type: MealType
  entries: FoodEntry[]
}

function fmtOpt(val: number | null): string {
  return val != null ? String(val) : '\u2014'
}

export default function MealSection({ type, entries }: MealSectionProps) {
  const openForEdit = useEntryFormStore((s) => s.openForEdit)
  const deleteMutation = useDeleteEntry()
  const createPresetMutation = useCreatePreset()

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold text-md mb-2">{MEAL_LABELS[type]}</h3>

      {entries.length === 0 ? (
        <p className="text-gray-400 text-sm">No entries yet</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="group flex items-center gap-2 text-sm">
              <div className="flex-1 min-w-0">
                <span className="font-medium">{entry.name}</span>
                <span className="text-gray-500 ml-2">
                  {entry.weight_g}g · {entry.time?.slice(0, 5)}
                </span>
              </div>

              <span className="text-gray-400 text-xs ml-1 space-x-1 hidden group-hover:inline">
                <span className="tabular-nums">P:{fmtOpt(entry.protein_per_100g)}</span>
                <span className="tabular-nums">C:{fmtOpt(entry.carbs_per_100g)}</span>
                <span className="tabular-nums">F:{fmtOpt(entry.fat_per_100g)}</span>
              </span>

              <span className="text-gray-700 tabular-nums font-medium whitespace-nowrap">
                {Math.round(entry.calories)} cal
              </span>

              <div className="flex items-center gap-1 ml-1">
                <button
                  onClick={() => openForEdit(entry)}
                  className="text-blue-500 hover:text-blue-700 text-xs"
                  title="Edit"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    createPresetMutation.mutate({
                      name: entry.name,
                      calories_per_100g: entry.calories_per_100g,
                      protein_per_100g: entry.protein_per_100g,
                      carbs_per_100g: entry.carbs_per_100g,
                      fat_per_100g: entry.fat_per_100g,
                    })
                  }}
                  disabled={createPresetMutation.isPending}
                  className="text-emerald-500 hover:text-emerald-700 text-xs"
                  title="Save as preset"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this entry?')) {
                      deleteMutation.mutate({ id: entry.id, date: entry.date })
                    }
                  }}
                  className="text-red-500 hover:text-red-700 text-xs"
                  title="Delete"
                >
                  Del
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
