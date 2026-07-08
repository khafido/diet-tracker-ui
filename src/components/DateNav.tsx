import { format, addDays, subDays } from 'date-fns'

interface DateNavProps {
  date: Date
  onChange: (date: Date) => void
}

export default function DateNav({ date, onChange }: DateNavProps) {
  const dateStr = format(date, 'yyyy-MM-dd')

  return (
    <div className="flex items-center justify-between bg-white px-4 py-3 border-b border-gray-200">
      <button
        onClick={() => onChange(subDays(date, 1))}
        className="text-gray-600 hover:text-gray-900 px-2 py-1"
      >
        &larr; Prev
      </button>

      <div className="flex items-center gap-3">
        <span className="font-semibold text-lg">{dateStr}</span>
        <button
          onClick={() => onChange(new Date())}
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Today
        </button>
      </div>

      <button
        onClick={() => onChange(addDays(date, 1))}
        className="text-gray-600 hover:text-gray-900 px-2 py-1"
      >
        Next &rarr;
      </button>
    </div>
  )
}
