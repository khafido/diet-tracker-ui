import { useMemo, useState } from 'react'
import { Bookmark, Search } from 'lucide-react'
import { usePresets, useGlobalPresets } from '@/hooks/usePresets'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import EmptyState from '@/components/EmptyState'
import type { FoodPreset, GlobalFoodPreset } from '@/api/types'

interface PresetPickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (preset: FoodPreset | GlobalFoodPreset) => void
}

type FilterType = 'all' | 'user' | 'global'

const filterOptions: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'user', label: 'My Presets' },
  { value: 'global', label: 'Default Presets' },
]

type CombinedPreset =
  | { type: 'user'; data: FoodPreset }
  | { type: 'global'; data: GlobalFoodPreset }

function PresetSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <Skeleton className="h-5 w-32" />
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-16" />
      </div>
    </div>
  )
}

export default function PresetPicker({ open, onOpenChange, onSelect }: PresetPickerProps) {
  const { data: userPresets, isLoading: isLoadingUser } = usePresets()
  const { data: globalPresets, isLoading: isLoadingGlobal } = useGlobalPresets()
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')

  const combined: CombinedPreset[] = useMemo(
    () => [
      ...(globalPresets?.map((p) => ({ type: 'global' as const, data: p })) ?? []),
      ...(userPresets?.map((p) => ({ type: 'user' as const, data: p })) ?? []),
    ],
    [userPresets, globalPresets]
  )

  const filtered = useMemo(
    () =>
      combined
        .filter((item) => filter === 'all' || item.type === filter)
        .filter((item) =>
          item.data.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
        ),
    [combined, filter, searchQuery]
  )

  const isLoading = isLoadingUser || isLoadingGlobal
  const hasAnyPresets = (userPresets?.length ?? 0) > 0 || (globalPresets?.length ?? 0) > 0

  const handleSelect = (preset: FoodPreset | GlobalFoodPreset) => {
    onSelect(preset)
    onOpenChange(false)
    setSearchQuery('')
    setFilter('all')
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="sm:max-w-md sm:mx-auto sm:rounded-t-xl h-[85vh] overflow-y-auto pb-8"
      >
        <SheetHeader className="text-left">
          <SheetTitle>Add from Preset</SheetTitle>
          <SheetDescription>Tap a preset to add it to today&apos;s log.</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search presets"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>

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

          <div className="space-y-3">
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
              filtered.map((item) => {
                const preset = item.data
                const category =
                  item.type === 'global' ? (preset as GlobalFoodPreset).category : null

                return (
                  <button
                    key={`${item.type}-${preset.id}`}
                    onClick={() => handleSelect(preset)}
                    className="w-full text-left rounded-lg border bg-card p-4 transition-colors hover:bg-muted/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="font-medium truncate">{preset.name}</div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {category && (
                        <Badge variant="outline" className="text-primary border-primary/50">
                          {category}
                        </Badge>
                      )}
                      {preset.calories_per_100g != null && (
                        <Badge variant="secondary">{preset.calories_per_100g} kcal</Badge>
                      )}
                      {preset.protein_per_100g != null && (
                        <Badge variant="secondary" className="text-blue-600 bg-blue-500/10">
                          P {preset.protein_per_100g}g
                        </Badge>
                      )}
                      {preset.carbs_per_100g != null && (
                        <Badge variant="secondary" className="text-amber-600 bg-amber-500/10">
                          C {preset.carbs_per_100g}g
                        </Badge>
                      )}
                      {preset.fat_per_100g != null && (
                        <Badge variant="secondary" className="text-rose-600 bg-rose-500/10">
                          F {preset.fat_per_100g}g
                        </Badge>
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
