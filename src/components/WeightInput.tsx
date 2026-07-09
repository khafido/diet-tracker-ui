import { useState, type FormEvent } from 'react'
import { useSaveWeight } from '../hooks/useWeight'
import type { WeightEntry } from '../api/types'

interface WeightInputProps {
  date: string
  entry: WeightEntry | null
}

export default function WeightInput({ date, entry }: WeightInputProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const saveWeight = useSaveWeight()

  const startEdit = () => {
    setValue(entry ? String(entry.weight_kg) : '')
    setError('')
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setError('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const weight = Number(value)
    if (!value || isNaN(weight) || weight <= 0) {
      setError('Enter a valid weight')
      return
    }

    try {
      await saveWeight.mutateAsync({ date, weight_kg: weight })
      setEditing(false)
    } catch {
      setError('Failed to save')
    }
  }

  if (!editing && entry) {
    return (
      <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
        <div>
          <span className="text-sm text-gray-500">Today's weight</span>
          <span className="ml-2 text-lg font-semibold text-gray-800">
            {entry.weight_kg} kg
          </span>
        </div>
        <button
          onClick={startEdit}
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Update
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <label className="text-sm text-gray-500 shrink-0">Weight (kg)</label>
        <input
          type="number"
          step="0.1"
          min="0.1"
          placeholder="75.0"
          value={editing ? value : entry ? String(entry.weight_kg) : value}
          onChange={(e) => {
            setValue(e.target.value)
            if (!editing) setEditing(true)
          }}
          className="flex-1 border rounded px-3 py-2 min-w-0"
          autoFocus={editing}
        />
        <button
          type="submit"
          disabled={saveWeight.isPending}
          className="bg-emerald-500 text-white px-4 py-2 rounded font-medium text-sm hover:bg-emerald-600 disabled:opacity-50 shrink-0"
        >
          {saveWeight.isPending ? 'Saving...' : 'Save'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={cancelEdit}
            className="text-gray-400 hover:text-gray-600 text-sm shrink-0"
          >
            Cancel
          </button>
        )}
      </form>
      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </div>
  )
}
