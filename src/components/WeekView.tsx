import { format, addWeeks, startOfWeek } from 'date-fns'
import type { DaySummary } from '../hooks/useHistory'

interface WeekViewProps {
  anchorDate: Date
  days: DaySummary[]
  onPrev: () => void
  onNext: () => void
  onSelectDate: (date: string) => void
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function WeekView({ anchorDate, days, onPrev, onNext, onSelectDate }: WeekViewProps) {
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 })
  const weekLabel = `${format(weekStart, 'MMM d')} – ${format(addWeeks(weekStart, 1), 'MMM d, yyyy')}`
  const maxCal = Math.max(...days.map((d) => d.calories), 1)

  return (
    <div>
      <div className="flex items-center justify-between px-4 py-2">
        <button onClick={onPrev} className="text-gray-600 hover:text-gray-900 px-2 text-lg">&larr;</button>
        <span className="text-sm font-medium text-gray-700">{weekLabel}</span>
        <button onClick={onNext} className="text-gray-600 hover:text-gray-900 px-2 text-lg">&rarr;</button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-2">
        {DAY_LABELS.map((l) => (
          <div key={l} className="text-center text-xs text-gray-400 py-1">{l}</div>
        ))}

        {days.map((d) => {
          const dayNum = format(new Date(d.date + 'T00:00:00'), 'd')
          const heightPct = maxCal > 0 ? (d.calories / maxCal) * 100 : 0

          return (
            <div
              key={d.date}
              onClick={() => onSelectDate(d.date)}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <div className="w-full px-0.5 flex-1 flex flex-col justify-end min-h-[140px]">
                <div
                  className="w-full bg-emerald-500 rounded-t transition-all"
                  style={{ height: `${Math.max(heightPct, 4)}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">{dayNum}</span>
              <span className="text-[10px] text-gray-400 tabular-nums">
                {Math.round(d.calories)}
              </span>
              {d.weight_kg != null && (
                <span className="text-[10px] text-blue-600 font-medium tabular-nums">
                  {d.weight_kg}kg
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
