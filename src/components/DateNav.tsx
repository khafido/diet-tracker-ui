import { format, addDays, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DateNavProps {
  date: Date
  onChange: (date: Date) => void
}

export default function DateNav({ date, onChange }: DateNavProps) {
  const dateStr = format(date, 'yyyy-MM-dd')
  const displayDate = format(date, 'EEEE, MMM d')

  return (
    <div className="flex items-center justify-between bg-background px-4 py-3 border-b">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(subDays(date, 1))}
        aria-label="Previous day"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>

      <div className="flex flex-col items-center">
        <span className="font-semibold text-base">{displayDate}</span>
        <span className="text-xs text-muted-foreground">{dateStr}</span>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange(new Date())}
        className="gap-1.5"
      >
        <Calendar className="h-4 w-4" />
        Today
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(addDays(date, 1))}
        aria-label="Next day"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  )
}
