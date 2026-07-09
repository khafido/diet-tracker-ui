import { useState } from 'react'
import { format } from 'date-fns'
import { Bookmark, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { usePresets, useUpdatePreset, useDeletePreset } from '@/hooks/usePresets'
import { useEntryFormStore } from '@/store/entryFormStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import EmptyState from '@/components/EmptyState'
import ConfirmDialog from '@/components/ConfirmDialog'
import type { FoodPreset } from '@/api/types'

function PresetRow({
  preset,
  onEdit,
}: {
  preset: FoodPreset
  onEdit: (p: FoodPreset) => void
}) {
  const prefillFromPreset = useEntryFormStore((s) => s.prefillFromPreset)
  const [showDelete, setShowDelete] = useState(false)
  const deletePreset = useDeletePreset()

  return (
    <>
      <Card>
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <button
            onClick={() => prefillFromPreset(preset, format(new Date(), 'yyyy-MM-dd'))}
            className="text-left flex-1 min-w-0"
          >
            <div className="font-medium truncate">{preset.name}</div>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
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

          <div className="flex items-center gap-0.5 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(preset)}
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
        </CardContent>
      </Card>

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
    </>
  )
}

function EditPresetForm({
  preset,
  onCancel,
}: {
  preset: FoodPreset
  onCancel: () => void
}) {
  const updatePreset = useUpdatePreset()
  const [form, setForm] = useState({
    name: preset.name,
    calories_per_100g: preset.calories_per_100g != null ? String(preset.calories_per_100g) : '',
    protein_per_100g: preset.protein_per_100g != null ? String(preset.protein_per_100g) : '',
    carbs_per_100g: preset.carbs_per_100g != null ? String(preset.carbs_per_100g) : '',
    fat_per_100g: preset.fat_per_100g != null ? String(preset.fat_per_100g) : '',
  })

  const update = (f: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }))

  const toNumOrNull = (v: string) => {
    if (v === '') return null
    const n = Number(v)
    return isNaN(n) ? null : n
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    updatePreset.mutate(
      {
        id: preset.id,
        name: form.name,
        calories_per_100g: toNumOrNull(form.calories_per_100g),
        protein_per_100g: toNumOrNull(form.protein_per_100g),
        carbs_per_100g: toNumOrNull(form.carbs_per_100g),
        fat_per_100g: toNumOrNull(form.fat_per_100g),
      },
      {
        onSuccess: () => {
          toast.success('Preset updated')
          onCancel()
        },
        onError: () => toast.error('Failed to update preset'),
      },
    )
  }

  return (
    <Card className="border-primary/30">
      <CardContent className="p-4 space-y-3">
        <Input
          type="text"
          value={form.name}
          onChange={update('name')}
          placeholder="Name"
          autoFocus
        />
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" value={form.calories_per_100g} onChange={update('calories_per_100g')} placeholder="Calories" min="0" />
          <Input type="number" value={form.protein_per_100g} onChange={update('protein_per_100g')} placeholder="Protein (g)" min="0" />
          <Input type="number" value={form.carbs_per_100g} onChange={update('carbs_per_100g')} placeholder="Carbs (g)" min="0" />
          <Input type="number" value={form.fat_per_100g} onChange={update('fat_per_100g')} placeholder="Fat (g)" min="0" />
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={updatePreset.isPending}
            className="flex-1"
          >
            {updatePreset.isPending ? 'Saving...' : 'Save'}
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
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

export default function PresetsScreen() {
  const { data: presets, isLoading } = usePresets()
  const [editingId, setEditingId] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b px-4 py-3 bg-card">
        <h1 className="text-lg font-bold">Presets</h1>
        <p className="text-sm text-muted-foreground">Tap to quick-add an entry</p>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-3 pb-24">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <PresetSkeleton key={i} />)
        ) : !presets || presets.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No presets yet"
            description="Save foods you eat often to add them quickly next time."
          />
        ) : (
          presets.map((p) =>
            editingId === p.id ? (
              <EditPresetForm
                key={p.id}
                preset={p}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <PresetRow
                key={p.id}
                preset={p}
                onEdit={(preset) => setEditingId(preset.id)}
              />
            ),
          )
        )}
      </div>
    </div>
  )
}
