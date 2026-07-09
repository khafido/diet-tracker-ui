import { useState } from 'react'
import { Flame, Dumbbell, Wheat, Droplet, BarChart3, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { UserGoals } from '@/api/types'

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

interface MacroRowProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number
  goal: number | null | undefined
  unit: string
  indicatorClassName?: string
}

function MacroRow({ icon: Icon, label, value, goal, unit, indicatorClassName }: MacroRowProps) {
  const pct = safePercent(value, goal)
  const goalValue = goal ?? 0

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </div>
        <div className="font-medium tabular-nums">
          {Math.round(value)} / {goalValue > 0 ? Math.round(goalValue) : '—'}
          {unit}
          <span className="text-muted-foreground ml-1">({Math.round(pct)}%)</span>
        </div>
      </div>
      <Progress value={pct} indicatorClassName={indicatorClassName} />
    </div>
  )
}

export default function SummaryCard({ goals, totals }: SummaryCardProps) {
  const [showMacros, setShowMacros] = useState(false)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BarChart3 className="h-5 w-5 text-primary" />
          Today's Summary
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <MacroRow
          icon={Flame}
          label="Calories"
          value={totals.calories}
          goal={goals?.daily_calories}
          unit=""
          indicatorClassName="bg-emerald-500"
        />

        {showMacros && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <MacroRow
              icon={Dumbbell}
              label="Protein"
              value={totals.protein}
              goal={goals?.protein}
              unit="g"
              indicatorClassName="bg-blue-500"
            />
            <MacroRow
              icon={Wheat}
              label="Carbs"
              value={totals.carbs}
              goal={goals?.carbs}
              unit="g"
              indicatorClassName="bg-amber-500"
            />
            <MacroRow
              icon={Droplet}
              label="Fat"
              value={totals.fat}
              goal={goals?.fat}
              unit="g"
              indicatorClassName="bg-rose-500"
            />
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowMacros((s) => !s)}
          className={cn(
            'w-full gap-1 text-muted-foreground hover:text-foreground',
            showMacros && 'text-foreground'
          )}
        >
          {showMacros ? (
            <>
              <ChevronUp className="h-4 w-4" /> Hide macros
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> Show macros
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
