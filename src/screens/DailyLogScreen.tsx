import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { useDailyLog } from '../hooks/useDailyLog'
import { MEAL_TYPES } from '../api/types'
import { useEntryFormStore } from '../store/entryFormStore'
import DateNav from '../components/DateNav'
import WeightInput from '../components/WeightInput'
import SummaryCard from '../components/SummaryCard'
import MealSection from '../components/MealSection'
import EntryFormScreen from './EntryFormScreen'

export default function DailyLogScreen() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [date, setDate] = useState(() => {
    const param = searchParams.get('date')
    return param ? new Date(param + 'T00:00:00') : new Date()
  })

  const dateStr = format(date, 'yyyy-MM-dd')
  const openForCreate = useEntryFormStore((s) => s.openForCreate)

  const { entries, goals, weight, isLoading } = useDailyLog(dateStr)

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )

  const handleDateChange = (newDate: Date) => {
    setDate(newDate)
    setSearchParams({ date: format(newDate, 'yyyy-MM-dd') }, { replace: true })
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <DateNav date={date} onChange={handleDateChange} />

      <div className="max-w-lg mx-auto p-4 space-y-4 pb-24">
        {isLoading ? (
          <p className="text-center text-gray-500 pt-8">Loading...</p>
        ) : (
          <>
            <WeightInput date={dateStr} entry={weight} />
            <SummaryCard goals={goals} totals={totals} />

            {MEAL_TYPES.map((type) => (
              <MealSection
                key={type}
                type={type}
                entries={entries.filter((e) => e.meal_type === type)}
              />
            ))}

            <button
              onClick={() => openForCreate(dateStr)}
              className="w-full bg-emerald-500 text-white py-3 rounded-lg font-medium hover:bg-emerald-600"
            >
              + Add Entry
            </button>
          </>
        )}
      </div>

      <EntryFormScreen />
    </div>
  )
}
