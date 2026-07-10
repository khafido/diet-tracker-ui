import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { UtensilsCrossed, Plus } from 'lucide-react'
import { useDailyLog } from '@/hooks/useDailyLog'
import { MEAL_TYPES } from '@/api/types'
import type { MealType } from '@/api/types'
import { useEntryFormStore } from '@/store/entryFormStore'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import DateNav from '@/components/DateNav'
import WeightInput from '@/components/WeightInput'
import SummaryCard from '@/components/SummaryCard'
import MealSection from '@/components/MealSection'
import PresetPicker from '@/components/PresetPicker'
import EmptyState from '@/components/EmptyState'

function SummaryCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-4 shadow">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-2 w-full" />
      <Skeleton className="h-2 w-full" />
    </div>
  )
}

function MealSectionSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3 shadow">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
    </div>
  )
}

export default function DailyLogScreen() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [date, setDate] = useState(() => {
    const param = searchParams.get('date')
    return param ? new Date(param + 'T00:00:00') : new Date()
  })

  const dateStr = format(date, 'yyyy-MM-dd')
  const openForCreate = useEntryFormStore((s) => s.openForCreate)
  const prefillFromPreset = useEntryFormStore((s) => s.prefillFromPreset)

  const [presetPickerOpen, setPresetPickerOpen] = useState(false)
  const [presetMealType, setPresetMealType] = useState<MealType | null>(null)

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

  const hasEntries = entries.length > 0

  return (
    <div className="min-h-screen bg-background">
      <DateNav date={date} onChange={handleDateChange} />

      <div className="max-w-lg mx-auto p-4 space-y-4 pb-24">
        {isLoading ? (
          <>
            <SummaryCardSkeleton />
            {MEAL_TYPES.map((type) => (
              <MealSectionSkeleton key={type} />
            ))}
          </>
        ) : (
          <>
            <WeightInput date={dateStr} entry={weight} />
            <SummaryCard goals={goals} totals={totals} />

            <Button
              variant="outline"
              className="w-full"
              onClick={() => openForCreate(dateStr)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Manual Entry
            </Button>

            {hasEntries ? (
              MEAL_TYPES.map((type) => (
                <MealSection
                  key={type}
                  type={type}
                  entries={entries.filter((e) => e.meal_type === type)}
                  onAddFromPreset={(type) => {
                    setPresetMealType(type)
                    setPresetPickerOpen(true)
                  }}
                />
              ))
            ) : (
              <EmptyState
                icon={UtensilsCrossed}
                title="No entries yet"
                description="Start tracking your first meal of the day."
                action={{ label: 'Add Manual Entry', onClick: () => openForCreate(dateStr) }}
              />
            )}

          </>
        )}
      </div>

      <PresetPicker
        open={presetPickerOpen}
        onOpenChange={setPresetPickerOpen}
        onSelect={(preset) => {
          prefillFromPreset(preset, dateStr, presetMealType ?? undefined)
        }}
      />
    </div>
  )
}
