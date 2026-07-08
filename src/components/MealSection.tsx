import type { FoodEntry, MealType } from '../api/types'
import { MEAL_LABELS } from '../api/types'

interface MealSectionProps {
  type: MealType
  entries: FoodEntry[]
}

export default function MealSection({ type, entries }: MealSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold text-md mb-2">{MEAL_LABELS[type]}</h3>

      {entries.length === 0 ? (
        <p className="text-gray-400 text-sm">No entries yet</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="flex justify-between items-center text-sm">
              <div>
                <span className="font-medium">{entry.name}</span>
                <span className="text-gray-500 ml-2">
                  {entry.weight_g}g · {entry.time?.slice(0, 5)}
                </span>
              </div>
              <span className="text-gray-700 tabular-nums">
                {Math.round(entry.calories)} cal
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
