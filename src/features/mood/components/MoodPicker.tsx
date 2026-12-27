import { useId, type Ref } from 'react'
import { MOODS, type Mood } from '../types'
import { MoodLabel } from './MoodLabel'

interface MoodPickerProps {
  value: Mood | null
  error?: string
  firstOptionRef?: Ref<HTMLInputElement>
  onChange: (mood: Mood) => void
}

export function MoodPicker({
  value,
  error,
  firstOptionRef,
  onChange,
}: MoodPickerProps) {
  const name = useId()
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium">Mood</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {MOODS.map((mood, index) => (
          <label
            key={mood.value}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm hover:bg-accent-soft has-checked:border-ink has-checked:font-semibold"
          >
            <input
              ref={index === 0 ? firstOptionRef : undefined}
              type="radio"
              name={name}
              value={mood.value}
              checked={value === mood.value}
              required
              onChange={() => onChange(mood.value)}
              className="accent-accent"
            />
            <MoodLabel mood={mood.value} />
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
