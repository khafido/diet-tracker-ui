import { useState } from 'react'
import { addWeeks, subWeeks, addMonths, subMonths, startOfWeek } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { useHistory } from '../hooks/useHistory'
import WeekView from '../components/WeekView'
import MonthView from '../components/MonthView'

export default function HistoryScreen() {
  const navigate = useNavigate()
  const [range, setRange] = useState<'week' | 'month'>('week')
  const [anchorDate, setAnchorDate] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))

  const { days, isLoading } = useHistory(range, anchorDate)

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
    <div className="min-h-screen bg-gray-100">
      {/* Range toggle */}
      <div className="flex bg-white border-b border-gray-200">
        <button
          onClick={() => setRange('week')}
          className={`flex-1 py-3 text-sm font-medium ${
            range === 'week'
              ? 'text-emerald-600 border-b-2 border-emerald-600'
              : 'text-gray-500'
          }`}
        >
          Week
        </button>
        <button
          onClick={() => setRange('month')}
          className={`flex-1 py-3 text-sm font-medium ${
            range === 'month'
              ? 'text-emerald-600 border-b-2 border-emerald-600'
              : 'text-gray-500'
          }`}
        >
          Month
        </button>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-500 py-8">Loading...</p>
      ) : range === 'week' ? (
        <div className="max-w-lg mx-auto">
          <WeekView
            anchorDate={anchorDate}
            days={days}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelectDate={handleSelectDate}
          />
        </div>
      ) : (
        <div className="max-w-lg mx-auto">
          <MonthView
            anchorDate={anchorDate}
            days={days}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelectDate={handleSelectDate}
          />
        </div>
      )}
    </div>
  )
}
