import { useState } from 'react'
import { addWeeks, subWeeks, addMonths, subMonths, startOfWeek } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { useHistory } from '@/hooks/useHistory'
import { useGoals } from '@/hooks/useGoals'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import WeekView from '@/components/WeekView'
import MonthView from '@/components/MonthView'

export default function HistoryScreen() {
  const navigate = useNavigate()
  const [range, setRange] = useState<'week' | 'month'>('week')
  const [anchorDate, setAnchorDate] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))

  const { days, isLoading } = useHistory(range, anchorDate)
  const { data: goals, isLoading: goalsLoading } = useGoals()

  const handlePrev = () => {
    setAnchorDate((d) =>
      range === 'week' ? subWeeks(d, 1) : subMonths(d, 1),
    )
  }

  const handleNext = () => {
    setAnchorDate((d) =>
      range === 'week' ? addWeeks(d, 1) : addMonths(d, 1),
    )
  }

  const handleSelectDate = (date: string) => {
    navigate(`/?date=${date}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-3 border-b">
        <Tabs value={range} onValueChange={(v) => setRange(v as 'week' | 'month')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="max-w-lg mx-auto py-4">
        {range === 'week' ? (
          <WeekView
            anchorDate={anchorDate}
            days={days}
            dailyCalorieGoal={goals?.daily_calories}
            isLoading={isLoading || goalsLoading}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelectDate={handleSelectDate}
          />
        ) : (
          <MonthView
            anchorDate={anchorDate}
            days={days}
            isLoading={isLoading}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelectDate={handleSelectDate}
          />
        )}
      </div>
    </div>
  )
}
