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
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { DaySummary } from '@/hooks/useHistory'

interface MonthViewProps {
  anchorDate: Date
  days: DaySummary[]
  isLoading?: boolean
  onPrev: () => void
  onNext: () => void
  onSelectDate: (date: string) => void
}

const WEEK_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function MonthView({
  anchorDate,
  days,
  isLoading,
  onPrev,
  onNext,
  onSelectDate,
}: MonthViewProps) {
  const monthStart = startOfMonth(anchorDate)
  const monthEnd = endOfMonth(anchorDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd })

  const totalsByDate = new Map(days.map((d) => [d.date, d]))

  return (
    <div>
      <div className="flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous month">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-sm font-semibold">{format(anchorDate, 'MMMM yyyy')}</span>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next month">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-2 mb-1">
        {WEEK_HEADERS.map((h) => (
          <div
            key={h}
            className="text-center text-xs text-muted-foreground py-1 border-b"
          >
            {h}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 px-2">
        {isLoading
          ? Array.from({ length: 42 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))
          : calDays.map((d) => {
              const dateStr = format(d, 'yyyy-MM-dd')
              const summary = totalsByDate.get(dateStr)
              const inMonth = isSameMonth(d, anchorDate)
              const today = isToday(d)
              const dayNum = format(d, 'd')
              const hasEntries = summary && summary.count > 0

              return (
                <div
                  key={dateStr}
                  onClick={() => onSelectDate(dateStr)}
                  className={cn(
                    'aspect-square flex flex-col items-center justify-center rounded-md cursor-pointer text-sm transition-colors',
                    !inMonth && 'opacity-30',
                    !today && 'hover:bg-muted'
                  )}
                >
                  {today ? (
                    <Badge variant="outline" className="font-bold">
                      {dayNum}
                    </Badge>
                  ) : (
                    <span className="text-foreground">{dayNum}</span>
                  )}

                  {summary && summary.calories > 0 && (
                    <span className="text-[10px] text-muted-foreground tabular-nums mt-0.5">
                      {Math.round(summary.calories)}
                    </span>
                  )}

                  {hasEntries && (
                    <span className="mt-1 h-1 w-1 rounded-full bg-primary" />
                  )}

                  {summary && summary.weight_kg != null && !hasEntries && (
                    <span className="text-[10px] text-blue-500 font-medium tabular-nums mt-0.5">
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
