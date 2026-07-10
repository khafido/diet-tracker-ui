import { useState, useEffect, type FormEvent } from 'react'
import { toast } from 'sonner'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useEntryFormStore } from '@/store/entryFormStore'
import { useCreateEntry, useUpdateEntry, useDeleteEntry } from '@/hooks/useEntryMutations'
import { useCreatePreset } from '@/hooks/usePresets'
import { MEAL_TYPES, MEAL_LABELS } from '@/api/types'
import type { MealType } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet'
import ConfirmDialog from '@/components/ConfirmDialog'

function emptyForm(date: string) {
  return {
    name: '',
    weight_g: '',
    meal_type: 'breakfast' as MealType,
    time: '12:00',
    date,
    calories_per_100g: '',
    protein_per_100g: '',
    carbs_per_100g: '',
    fat_per_100g: '',
  }
}

export default function EntryFormScreen() {
  const { open, editingEntry, prefillPreset, date, defaultMealType, close } = useEntryFormStore()
  const createMutation = useCreateEntry()
  const updateMutation = useUpdateEntry()
  const deleteMutation = useDeleteEntry()
  const createPresetMutation = useCreatePreset()
  const [form, setForm] = useState(emptyForm(date))
  const [saveAsPreset, setSaveAsPreset] = useState(false)
  const [showNutrition, setShowNutrition] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      if (editingEntry) {
        setForm({
          name: editingEntry.name,
          weight_g: String(editingEntry.weight_g),
          meal_type: editingEntry.meal_type,
          time: editingEntry.time?.slice(0, 5) || '12:00',
          date: editingEntry.date,
          calories_per_100g: editingEntry.calories_per_100g != null ? String(editingEntry.calories_per_100g) : '',
          protein_per_100g: editingEntry.protein_per_100g != null ? String(editingEntry.protein_per_100g) : '',
          carbs_per_100g: editingEntry.carbs_per_100g != null ? String(editingEntry.carbs_per_100g) : '',
          fat_per_100g: editingEntry.fat_per_100g != null ? String(editingEntry.fat_per_100g) : '',
        })
        setShowNutrition(true)
      } else if (prefillPreset) {
        setForm({
          ...emptyForm(date),
          meal_type: defaultMealType ?? 'breakfast',
          name: prefillPreset.name,
          calories_per_100g: prefillPreset.calories_per_100g != null ? String(prefillPreset.calories_per_100g) : '',
          protein_per_100g: prefillPreset.protein_per_100g != null ? String(prefillPreset.protein_per_100g) : '',
          carbs_per_100g: prefillPreset.carbs_per_100g != null ? String(prefillPreset.carbs_per_100g) : '',
          fat_per_100g: prefillPreset.fat_per_100g != null ? String(prefillPreset.fat_per_100g) : '',
        })
        setShowNutrition(true)
      } else {
        setForm({ ...emptyForm(date), meal_type: defaultMealType ?? 'breakfast' })
        setShowNutrition(false)
      }
      setSaveAsPreset(false)
      setError('')
    }
  }, [open, editingEntry, prefillPreset, date, defaultMealType])

  const isLoading = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending

  const updateField = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const toNumberOrNull = (v: string) => {
    if (v === '') return null
    const n = Number(v)
    return isNaN(n) ? null : n
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const body = {
      name: form.name,
      weight_g: Number(form.weight_g) || 0,
      meal_type: form.meal_type,
      time: form.time,
      date: form.date,
      calories_per_100g: toNumberOrNull(form.calories_per_100g),
      protein_per_100g: toNumberOrNull(form.protein_per_100g),
      carbs_per_100g: toNumberOrNull(form.carbs_per_100g),
      fat_per_100g: toNumberOrNull(form.fat_per_100g),
    }

    if (!body.name.trim() || (body.weight_g ?? 0) <= 0) {
      setError('Name and weight are required')
      return
    }

    try {
      if (editingEntry) {
        await updateMutation.mutateAsync({ id: editingEntry.id, ...body })
        toast.success('Entry updated')
      } else {
        const createPromise = createMutation.mutateAsync(body)
        if (saveAsPreset) {
          await Promise.all([
            createPromise,
            createPresetMutation.mutateAsync({
              name: form.name,
              calories_per_100g: body.calories_per_100g,
              protein_per_100g: body.protein_per_100g,
              carbs_per_100g: body.carbs_per_100g,
              fat_per_100g: body.fat_per_100g,
            }),
          ])
          toast.success('Entry saved and preset created')
        } else {
          await createPromise
          toast.success('Entry saved')
        }
      }
      close()
    } catch {
      toast.error('Failed to save entry')
      setError('Failed to save entry')
    }
  }

  const handleDelete = async () => {
    if (!editingEntry) return
    try {
      await deleteMutation.mutateAsync({ id: editingEntry.id, date: editingEntry.date })
      toast.success('Entry deleted')
      setShowDeleteDialog(false)
      close()
    } catch {
      toast.error('Failed to delete entry')
    }
  }

  const title = editingEntry ? 'Edit Entry' : prefillPreset ? 'Add from Preset' : 'Add Entry'

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && close()}>
        <SheetContent side="bottom" className="sm:max-w-md sm:mx-auto sm:rounded-t-xl h-auto max-h-[90vh] overflow-y-auto pb-8">
          <SheetHeader className="text-left">
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{form.date}</SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-5 mt-6">
            <div className="space-y-1.5">
              <Label htmlFor="name">Food name</Label>
              <Input
                id="name"
                type="text"
                placeholder="e.g. Grilled chicken breast"
                value={form.name}
                onChange={updateField('name')}
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="weight">Weight (g)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="150"
                  value={form.weight_g}
                  onChange={updateField('weight_g')}
                  min="0"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={form.time}
                  onChange={updateField('time')}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Meal type</Label>
              <div className="flex flex-wrap gap-2">
                {MEAL_TYPES.map((t) => (
                  <Button
                    key={t}
                    type="button"
                    variant={form.meal_type === t ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, meal_type: t }))}
                  >
                    {MEAL_LABELS[t]}
                  </Button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowNutrition((s) => !s)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              {showNutrition ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              Nutrition per 100g (optional)
            </button>

            {showNutrition && (
              <div className="grid grid-cols-2 gap-3 rounded-lg border p-3 bg-muted/30">
                <div className="space-y-1">
                  <Label htmlFor="cals" className="text-xs">Calories</Label>
                  <Input id="cals" type="number" placeholder="kcal" value={form.calories_per_100g} onChange={updateField('calories_per_100g')} min="0" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="protein" className="text-xs">Protein (g)</Label>
                  <Input id="protein" type="number" placeholder="g" value={form.protein_per_100g} onChange={updateField('protein_per_100g')} min="0" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="carbs" className="text-xs">Carbs (g)</Label>
                  <Input id="carbs" type="number" placeholder="g" value={form.carbs_per_100g} onChange={updateField('carbs_per_100g')} min="0" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fat" className="text-xs">Fat (g)</Label>
                  <Input id="fat" type="number" placeholder="g" value={form.fat_per_100g} onChange={updateField('fat_per_100g')} min="0" />
                </div>
              </div>
            )}

            {!editingEntry && (
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAsPreset}
                  onChange={(e) => setSaveAsPreset(e.target.checked)}
                  className="rounded border-input text-primary focus:ring-primary h-4 w-4"
                />
                Save as preset
              </label>
            )}

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <SheetFooter className="flex-col-reverse sm:flex-col-reverse gap-2 pt-2">
              <Button type="button" variant="outline" onClick={close} className="w-full">
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
                {editingEntry ? 'Update Entry' : 'Save Entry'}
              </Button>
              {/* {editingEntry && (
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  Delete Entry
                </Button>
              )} */}
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete entry?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        destructive
      />
    </>
  )
}
