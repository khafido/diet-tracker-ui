import { format, addWeeks, startOfWeek, isToday } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { DaySummary } from '@/hooks/useHistory'

interface WeekViewProps {
  anchorDate: Date
  days: DaySummary[]
  dailyCalorieGoal?: number | null
  isLoading?: boolean
  onPrev: () => void
  onNext: () => void
  onSelectDate: (date: string) => void
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function barColorClass(calories: number, goal: number | null | undefined): string {
  if (!goal || goal === 0) return 'bg-muted'
  const ratio = calories / goal
  if (ratio < 0.85) return 'bg-emerald-500'
  if (ratio <= 1.05) return 'bg-amber-500'
  return 'bg-rose-500'
}

export default function WeekView({
  anchorDate,
  days,
  dailyCalorieGoal,
  isLoading,
  onPrev,
  onNext,
  onSelectDate,
}: WeekViewProps) {
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 })
  const weekLabel = `${format(weekStart, 'MMM d')} – ${format(addWeeks(weekStart, 1), 'MMM d, yyyy')}`
  const maxCal = Math.max(...days.map((d) => d.calories), dailyCalorieGoal || 0, 1)

  return (
    <div>
      <div className="flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous week">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-sm font-semibold">{weekLabel}</span>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next week">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-2">
        {DAY_LABELS.map((l) => (
          <div key={l} className="text-center text-xs text-muted-foreground py-1">
            {l}
          </div>
        ))}

        {isLoading
          ? Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <Skeleton className="w-full min-h-[140px] rounded-t" />
                <Skeleton className="h-3 w-6" />
                <Skeleton className="h-3 w-8" />
              </div>
            ))
          : days.map((d) => {
              const date = new Date(d.date + 'T00:00:00')
              const dayNum = format(date, 'd')
              const today = isToday(date)
              const heightPct = maxCal > 0 ? (d.calories / maxCal) * 100 : 0

              return (
                <div
                  key={d.date}
                  onClick={() => onSelectDate(d.date)}
                  className="flex flex-col items-center gap-1 cursor-pointer"
                >
                  <div
                    className={cn(
                      'w-full px-0.5 flex-1 flex flex-col justify-end min-h-[140px] rounded-t',
                      today && 'ring-2 ring-primary ring-offset-1'
                    )}
                  >
                    <div
                      className={cn(
                        'w-full rounded-t transition-all',
                        barColorClass(d.calories, dailyCalorieGoal)
                      )}
                      style={{ height: `${Math.max(heightPct, 4)}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'text-xs',
                      today ? 'font-bold text-primary' : 'text-muted-foreground'
                    )}
                  >
                    {dayNum}
                  </span>
                  <span className="text-[10px] text-muted-foreground tabular-nums">
                    {Math.round(d.calories)}
                  </span>
                  {d.weight_kg != null && (
                    <span className="text-[10px] text-blue-500 font-medium tabular-nums">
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
