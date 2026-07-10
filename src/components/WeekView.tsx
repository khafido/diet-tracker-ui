import { format, addWeeks, startOfWeek, isToday } from 'date-fns'
import { ChevronLeft, ChevronRight, Flame, Scale } from 'lucide-react'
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
  if (!goal || goal === 0) return 'bg-muted-foreground/30'
  const ratio = calories / goal
  if (ratio < 0.85) return 'bg-emerald-500'
  if (ratio <= 1.05) return 'bg-amber-500'
  return 'bg-rose-500'
}

function formatWeight(weight: number | null): string {
  console.log('Formatting weight:', weight, typeof weight);
  if (weight == null) return ''
  return Number.isInteger(weight) ? `${weight}` : `${Number(weight).toFixed(1)}`
}

interface WeightChartPoint {
  date: string
  weight: number | null
  x: number
  y: number
}

function buildWeightPoints(days: DaySummary[], width: number, height: number): WeightChartPoint[] {
  const padding = { top: 16, right: 8, bottom: 40, left: 40 }
  const plotW = width - padding.left - padding.right
  const plotH = height - padding.top - padding.bottom

  const weights = days.map((d) => d.weight_kg).filter((w): w is number => w != null)
  if (weights.length === 0) {
    return days.map((d, i) => ({
      date: d.date,
      weight: null,
      x: padding.left + (i * plotW) / 6,
      y: padding.top + plotH / 2,
    }))
  }

  const minW = Math.min(...weights)
  const maxW = Math.max(...weights)
  const pad = Math.max((maxW - minW) * 0.15, 1)
  const yMin = minW - pad
  const yMax = maxW + pad
  const yRange = yMax - yMin || 1

  return days.map((d, i) => {
    const x = padding.left + (i * plotW) / 6
    if (d.weight_kg == null) {
      return { date: d.date, weight: null, x, y: padding.top + plotH }
    }
    const y = padding.top + plotH - ((d.weight_kg - yMin) / yRange) * plotH
    return { date: d.date, weight: d.weight_kg, x, y }
  })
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

  const weightValues = days.map((d) => d.weight_kg).filter((w): w is number => w != null)
  const weightMin = weightValues.length ? Math.min(...weightValues) : null
  const weightMax = weightValues.length ? Math.max(...weightValues) : null

  const chartW = 350
  const chartH = 180
  const points = buildWeightPoints(days, chartW, chartH)

  const lineSegments: Array<[WeightChartPoint, WeightChartPoint]> = []
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    if (a.weight != null && b.weight != null) {
      lineSegments.push([a, b])
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous week">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-sm font-semibold">{weekLabel}</span>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next week">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Calorie bar chart */}
      <section className="px-2">
        <div className="flex items-center gap-2 px-2 mb-3">
          <Flame className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold">Calories</h3>
          {dailyCalorieGoal ? (
            <span className="text-xs text-muted-foreground ml-auto">
              Goal: {Math.round(dailyCalorieGoal)} kcal
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-7 gap-1">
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
                  </div>
                )
              })}
        </div>
      </section>

      {/* Weight line chart */}
      <section className="px-2">
        <div className="flex items-center gap-2 px-2 mb-3">
          <Scale className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-semibold">Weight</h3>
          {weightMin != null && weightMax != null ? (
            <span className="text-xs text-muted-foreground ml-auto">
              {formatWeight(weightMin)} – {formatWeight(weightMax)} kg
            </span>
          ) : null}
        </div>

        <div className="rounded-lg border bg-card px-2 py-3">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="w-full h-[180px]" />
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-3 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <>
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Weight line chart"
              >
                {/* Y-axis grid lines */}
                {[0, 1, 2].map((i) => {
                  const y = 16 + (i * (chartH - 56)) / 2
                  return (
                    <line
                      key={i}
                      x1={40}
                      y1={y}
                      x2={chartW - 8}
                      y2={y}
                      className="stroke-border"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                  )
                })}

                {/* Connecting lines */}
                {lineSegments.map(([a, b], i) => (
                  <line
                    key={i}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className="stroke-blue-500"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ))}

                {/* Data points and interaction areas */}
                {points.map((p) => {
                  const date = new Date(p.date + 'T00:00:00')
                  const today = isToday(date)
                  const hasWeight = p.weight != null

                  return (
                    <g key={p.date}>
                      {hasWeight && (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={today ? 5 : 4}
                          className={cn(
                            'fill-background stroke-blue-500',
                            today && 'stroke-primary stroke-[3]'
                          )}
                          strokeWidth={2}
                        />
                      )}
                      {/* Invisible wider hit target for selecting a day */}
                      <rect
                        x={p.x - (chartW - 48) / 14}
                        y={8}
                        width={(chartW - 48) / 7}
                        height={chartH - 8}
                        fill="transparent"
                        className="cursor-pointer"
                        onClick={() => onSelectDate(p.date)}
                      />
                    </g>
                  )
                })}
              </svg>

              <div className="grid grid-cols-7 gap-1 mt-1">
                {days.map((d) => {
                  const date = new Date(d.date + 'T00:00:00')
                  const today = isToday(date)

                  return (
                    <button
                      key={d.date}
                      onClick={() => onSelectDate(d.date)}
                      className="flex flex-col items-center gap-0.5 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                      <span
                        className={cn(
                          'text-xs',
                          today ? 'font-bold text-primary' : 'text-muted-foreground'
                        )}
                      >
                        {format(date, 'd')}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] font-medium tabular-nums min-h-[14px]',
                          d.weight_kg != null ? 'text-blue-500' : 'text-transparent'
                        )}
                      >
                        {d.weight_kg != null ? formatWeight(d.weight_kg) : '-'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
