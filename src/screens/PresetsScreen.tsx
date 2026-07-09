import { useEffect, useState } from 'react'
import { format, isValid, parseISO } from 'date-fns'
import { useSearchParams } from 'react-router-dom'
import { Bookmark, Pencil, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { usePresets, useGlobalPresets, useCreatePreset, useUpdatePreset, useDeletePreset } from '@/hooks/usePresets'
import { useEntryFormStore } from '@/store/entryFormStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import EmptyState from '@/components/EmptyState'
import ConfirmDialog from '@/components/ConfirmDialog'
import type { FoodPreset, GlobalFoodPreset } from '@/api/types'

function PresetRow({
  preset,
  onEdit,
  date,
  isGlobal,
}: {
  preset: FoodPreset | GlobalFoodPreset
  onEdit?: (p: FoodPreset) => void
  date: string
  isGlobal: boolean
}) {
  const prefillFromPreset = useEntryFormStore((s) => s.prefillFromPreset)
  const [showDelete, setShowDelete] = useState(false)
  const deletePreset = useDeletePreset()
  const category = isGlobal ? (preset as GlobalFoodPreset).category : null

  return (
    <>
      <Card>
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <button
            onClick={() => prefillFromPreset(preset, date)}
            className="text-left flex-1 min-w-0"
          >
            <div className="font-medium truncate">{preset.name}</div>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {category && (
                <Badge variant="outline" className="text-primary border-primary/50">{category}</Badge>
              )}
              {preset.calories_per_100g != null && (
                <Badge variant="secondary">{preset.calories_per_100g} kcal</Badge>
              )}
              {preset.protein_per_100g != null && (
                <Badge variant="secondary" className="text-blue-600 bg-blue-500/10">P {preset.protein_per_100g}g</Badge>
              )}
              {preset.carbs_per_100g != null && (
                <Badge variant="secondary" className="text-amber-600 bg-amber-500/10">C {preset.carbs_per_100g}g</Badge>
              )}
              {preset.fat_per_100g != null && (
                <Badge variant="secondary" className="text-rose-600 bg-rose-500/10">F {preset.fat_per_100g}g</Badge>
              )}
            </div>
          </button>

          {!isGlobal && (
            <div className="flex items-center gap-0.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit?.(preset as FoodPreset)}
                title="Edit"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => setShowDelete(true)}
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {!isGlobal && (
        <ConfirmDialog
          open={showDelete}
          onOpenChange={setShowDelete}
          title="Delete preset?"
          description={`This will remove "${preset.name}" from your presets.`}
          confirmLabel="Delete"
          destructive
          onConfirm={() => {
            deletePreset.mutate(preset.id, {
              onSuccess: () => toast.success('Preset deleted'),
              onError: () => toast.error('Failed to delete preset'),
            })
          }}
        />
      )}
    </>
  )
}

const emptyForm = {
  name: '',
  calories_per_100g: '',
  protein_per_100g: '',
  carbs_per_100g: '',
  fat_per_100g: '',
}

function PresetFormModal({
  preset,
  open,
  onOpenChange,
}: {
  preset?: FoodPreset | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isEditing = preset != null
  const createPreset = useCreatePreset()
  const updatePreset = useUpdatePreset()
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (open) {
      if (isEditing) {
        setForm({
          name: preset.name,
          calories_per_100g: preset.calories_per_100g != null ? String(preset.calories_per_100g) : '',
          protein_per_100g: preset.protein_per_100g != null ? String(preset.protein_per_100g) : '',
          carbs_per_100g: preset.carbs_per_100g != null ? String(preset.carbs_per_100g) : '',
          fat_per_100g: preset.fat_per_100g != null ? String(preset.fat_per_100g) : '',
        })
      } else {
        setForm(emptyForm)
      }
    }
  }, [open, preset, isEditing])

  const update = (f: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }))

  const toNumOrNull = (v: string) => {
    if (v === '') return null
    const n = Number(v)
    return isNaN(n) ? null : n
  }

  const isPending = createPreset.isPending || updatePreset.isPending

  const handleSave = () => {
    if (!form.name.trim()) return

    const input = {
      name: form.name,
      calories_per_100g: toNumOrNull(form.calories_per_100g),
      protein_per_100g: toNumOrNull(form.protein_per_100g),
      carbs_per_100g: toNumOrNull(form.carbs_per_100g),
      fat_per_100g: toNumOrNull(form.fat_per_100g),
    }

    if (isEditing) {
      updatePreset.mutate(
        { id: preset.id, ...input },
        {
          onSuccess: () => {
            toast.success('Preset updated')
            onOpenChange(false)
          },
          onError: () => toast.error('Failed to update preset'),
        },
      )
    } else {
      createPreset.mutate(input, {
        onSuccess: () => {
          toast.success('Preset created')
          onOpenChange(false)
        },
        onError: () => toast.error('Failed to create preset'),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Preset' : 'Add Preset'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update this preset.' : 'Create a new food preset.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="preset-name">Name</Label>
            <Input
              id="preset-name"
              type="text"
              value={form.name}
              onChange={update('name')}
              placeholder="e.g. Grilled chicken breast"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="preset-calories">Calories per 100g</Label>
              <Input
                id="preset-calories"
                type="number"
                value={form.calories_per_100g}
                onChange={update('calories_per_100g')}
                placeholder="kcal"
                min="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="preset-protein">Protein per 100g</Label>
              <Input
                id="preset-protein"
                type="number"
                value={form.protein_per_100g}
                onChange={update('protein_per_100g')}
                placeholder="g"
                min="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="preset-carbs">Carbs per 100g</Label>
              <Input
                id="preset-carbs"
                type="number"
                value={form.carbs_per_100g}
                onChange={update('carbs_per_100g')}
                placeholder="g"
                min="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="preset-fat">Fat per 100g</Label>
              <Input
                id="preset-fat"
                type="number"
                value={form.fat_per_100g}
                onChange={update('fat_per_100g')}
                placeholder="g"
                min="0"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isPending} className="w-full sm:w-auto">
            {isPending ? 'Saving...' : isEditing ? 'Update Preset' : 'Create Preset'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PresetSkeleton() {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <Skeleton className="h-5 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
        </div>
      </CardContent>
    </Card>
  )
}

function getEntryDate(searchParams: URLSearchParams): string {
  const param = searchParams.get('date')
  if (param) {
    const parsed = parseISO(param)
    if (isValid(parsed)) return format(parsed, 'yyyy-MM-dd')
  }
  return format(new Date(), 'yyyy-MM-dd')
}

type CombinedPreset =
  | { type: 'user'; data: FoodPreset }
  | { type: 'global'; data: GlobalFoodPreset }

type FilterType = 'all' | 'user' | 'global'

const filterOptions: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'user', label: 'My Presets' },
  { value: 'global', label: 'Default Presets' },
]

export default function PresetsScreen() {
  const { data: presets, isLoading: isLoadingUser } = usePresets()
  const { data: globalPresets, isLoading: isLoadingGlobal } = useGlobalPresets()
  const [activePreset, setActivePreset] = useState<FoodPreset | 'new' | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')
  const [searchParams] = useSearchParams()
  const entryDate = getEntryDate(searchParams)

  const combined: CombinedPreset[] = [
    ...(globalPresets?.map((p) => ({ type: 'global' as const, data: p })) ?? []),
    ...(presets?.map((p) => ({ type: 'user' as const, data: p })) ?? []),
  ]

  const filtered = combined
    .filter((item) => filter === 'all' || item.type === filter)
    .filter((item) =>
      item.data.name.toLowerCase().includes(searchQuery.toLowerCase().trim()),
    )

  const isLoading = isLoadingUser || isLoadingGlobal
  const hasAnyPresets = (presets?.length ?? 0) > 0 || (globalPresets?.length ?? 0) > 0

  const isModalOpen = activePreset != null
  const editingPreset = activePreset === 'new' ? null : activePreset

  return (
    <div className="min-h-screen bg-background">
      {/* <div className="border-b px-4 py-3 bg-card">
        <h1 className="text-lg font-bold">Presets</h1>
        <p className="text-sm text-muted-foreground">Tap to quick-add an entry</p>
      </div> */}

      <div className="max-w-lg mx-auto p-4 space-y-3 pb-24">
        <Button
          size="icon"
          className="fixed right-4 bottom-20 h-14 w-14 rounded-full shadow-lg"
          onClick={() => setActivePreset('new')}
          aria-label="Add preset"
        >
          <Plus className="h-6 w-6" />
        </Button>

        <Input
          type="text"
          placeholder="Search presets"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <Button
              key={option.value}
              type="button"
              variant={filter === option.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(option.value)}
              className="rounded-full"
            >
              {option.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <PresetSkeleton key={i} />)
        ) : !hasAnyPresets ? (
          <EmptyState
            icon={Bookmark}
            title="No presets yet"
            description="Save foods you eat often to add them quickly next time."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No matches"
            description={`No presets found for "${searchQuery.trim()}".`}
          />
        ) : (
          filtered.map((item) =>
            item.type === 'global' ? (
              <PresetRow
                key={`global-${item.data.id}`}
                preset={item.data}
                date={entryDate}
                isGlobal
              />
            ) : (
              <PresetRow
                key={`user-${item.data.id}`}
                preset={item.data}
                onEdit={(preset) => setActivePreset(preset)}
                date={entryDate}
                isGlobal={false}
              />
            ),
          )
        )}
      </div>

      <PresetFormModal
        preset={editingPreset}
        open={isModalOpen}
        onOpenChange={(open) => !open && setActivePreset(null)}
      />
    </div>
  )
}
