import type { UserGoals } from '../api/types'

interface SummaryCardProps {
  goals: UserGoals | null
  totals: {
    calories: number
    protein: number
    carbs: number
    fat: number
  }
}

function safePercent(consumed: number, goal: number | null | undefined): number {
  if (!goal || goal === 0) return 0
  return Math.min(100, (consumed / goal) * 100)
}

function ProgressBar({ value, label, unit }: { value: number; label: string; unit?: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">
          {Math.round(value)}%{unit ? ` · ${unit}` : ''}
        </span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all"
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  )
}

export default function SummaryCard({ goals, totals }: SummaryCardProps) {
  const calPct = safePercent(totals.calories, goals?.daily_calories)
  const proteinPct = safePercent(totals.protein, goals?.protein)
  const carbsPct = safePercent(totals.carbs, goals?.carbs)
  const fatPct = safePercent(totals.fat, goals?.fat)

  const calGoal = goals?.daily_calories ?? 0

  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-3">
      <h2 className="font-semibold text-lg">Daily Summary</h2>

      <ProgressBar
        value={calPct}
        label="Calories"
        unit={`${Math.round(totals.calories)} / ${calGoal}`}
      />

      <div className="grid grid-cols-3 gap-3 pt-1">
        <ProgressBar value={proteinPct} label="Protein" />
        <ProgressBar value={carbsPct} label="Carbs" />
        <ProgressBar value={fatPct} label="Fat" />
      </div>
    </div>
  )
}
