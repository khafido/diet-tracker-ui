import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
} from 'date-fns'
import type { DaySummary } from '../hooks/useHistory'

interface MonthViewProps {
  anchorDate: Date
  days: DaySummary[]
  onPrev: () => void
  onNext: () => void
  onSelectDate: (date: string) => void
}

const WEEK_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function MonthView({ anchorDate, days, onPrev, onNext, onSelectDate }: MonthViewProps) {
  const monthStart = startOfMonth(anchorDate)
  const monthEnd = endOfMonth(anchorDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd })

  const totalsByDate = new Map(days.map((d) => [d.date, d]))

  return (
    <div>
      <div className="flex items-center justify-between px-4 py-2">
        <button onClick={onPrev} className="text-gray-600 hover:text-gray-900 px-2 text-lg">&larr;</button>
        <span className="text-sm font-medium text-gray-700">{format(anchorDate, 'MMMM yyyy')}</span>
        <button onClick={onNext} className="text-gray-600 hover:text-gray-900 px-2 text-lg">&rarr;</button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-2 mb-1">
        {WEEK_HEADERS.map((h) => (
          <div key={h} className="text-center text-xs text-gray-400 py-1">{h}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 px-2">
        {calDays.map((d) => {
          const dateStr = format(d, 'yyyy-MM-dd')
          const summary = totalsByDate.get(dateStr)
          const inMonth = isSameMonth(d, anchorDate)
          const today = isToday(d)
          const dayNum = format(d, 'd')

          return (
            <div
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={`
                aspect-square flex flex-col items-center justify-center rounded cursor-pointer text-sm
                ${inMonth ? '' : 'opacity-30'}
                ${today ? 'bg-emerald-100 ring-1 ring-emerald-400' : 'hover:bg-gray-100'}
              `}
            >
              <span className={today ? 'font-bold text-emerald-700' : 'text-gray-700'}>
                {dayNum}
              </span>
              {summary && summary.calories > 0 && (
                <span className="text-[10px] text-emerald-600 font-medium tabular-nums">
                  {Math.round(summary.calories)}
                </span>
              )}
              {summary && summary.weight_kg != null && (
                <span className="text-[10px] text-blue-600 font-medium tabular-nums">
                  {summary.weight_kg}kg
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
