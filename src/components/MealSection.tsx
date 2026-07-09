import { useState } from 'react'
import { Sunrise, Sun, Moon, Cookie, Pencil, Bookmark, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import EmptyState from './EmptyState'
import ConfirmDialog from './ConfirmDialog'
import type { FoodEntry, MealType } from '@/api/types'
import { MEAL_LABELS } from '@/api/types'
import { useEntryFormStore } from '@/store/entryFormStore'
import { useDeleteEntry } from '@/hooks/useEntryMutations'
import { useCreatePreset } from '@/hooks/usePresets'

interface MealSectionProps {
  type: MealType
  entries: FoodEntry[]
  date: string
}

const mealIcons: Record<MealType, typeof Sunrise> = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
}

function fmtOpt(val: number | null): string {
  return val != null ? String(Math.round(val * 10) / 10) : '—'
}

export default function MealSection({ type, entries, date }: MealSectionProps) {
  const openForEdit = useEntryFormStore((s) => s.openForEdit)
  const openForCreate = useEntryFormStore((s) => s.openForCreate)
  const deleteMutation = useDeleteEntry()
  const createPresetMutation = useCreatePreset()
  const [deleteTarget, setDeleteTarget] = useState<FoodEntry | null>(null)

  const Icon = mealIcons[type]
  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0)

  const handleSavePreset = (entry: FoodEntry) => {
    createPresetMutation.mutate(
      {
        name: entry.name,
        calories_per_100g: entry.calories_per_100g,
        protein_per_100g: entry.protein_per_100g,
        carbs_per_100g: entry.carbs_per_100g,
        fat_per_100g: entry.fat_per_100g,
      },
      {
        onSuccess: () => toast.success('Saved as preset'),
        onError: () => toast.error('Failed to save preset'),
      },
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    deleteMutation.mutate(
      { id: deleteTarget.id, date: deleteTarget.date },
      {
        onSuccess: () => {
          toast.success('Entry deleted')
          setDeleteTarget(null)
        },
        onError: () => toast.error('Failed to delete entry'),
      },
    )
  }

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow">
      <div className="flex items-center justify-between gap-2 p-4 pb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">{MEAL_LABELS[type]}</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => openForCreate(date, type)}
          title={`Add ${MEAL_LABELS[type].toLowerCase()}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4 pt-0">
        {entries.length === 0 ? (
          <EmptyState
            icon={Icon}
            title={`No ${MEAL_LABELS[type].toLowerCase()}`}
            description="Tap + Add Entry to log something for this meal."
          />
        ) : (
          <>
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{entry.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {entry.weight_g}g · {entry.time?.slice(0, 5)}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      <Badge variant="secondary" className="text-blue-600 bg-blue-500/10">
                        P {fmtOpt(entry.protein_per_100g)}
                      </Badge>
                      <Badge variant="secondary" className="text-amber-600 bg-amber-500/10">
                        C {fmtOpt(entry.carbs_per_100g)}
                      </Badge>
                      <Badge variant="secondary" className="text-rose-600 bg-rose-500/10">
                        F {fmtOpt(entry.fat_per_100g)}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="font-semibold whitespace-nowrap">
                      {Math.round(entry.calories)} cal
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openForEdit(entry)}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleSavePreset(entry)}
                        disabled={createPresetMutation.isPending}
                        title="Save as preset"
                      >
                        <Bookmark className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(entry)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end items-center gap-2 mt-3 pt-3 border-t text-sm text-muted-foreground">
              <span>Meal total</span>
              <span className="font-semibold text-foreground tabular-nums">
                {Math.round(totalCalories)} cal
              </span>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete entry?"
        description={deleteTarget ? `Remove "${deleteTarget.name}" from your log.` : ''}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
