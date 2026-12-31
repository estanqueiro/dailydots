import { useId, type Ref } from 'react'
import { MOODS, type Mood } from '../types'
import { MoodLabel } from './MoodLabel'

interface MoodPickerProps {
  value: Mood | null
  error?: string
  /** Ignores changes while leaving the options focusable. */
  isReadOnly?: boolean
  firstOptionRef?: Ref<HTMLInputElement>
  onChange: (mood: Mood) => void
}

export function MoodPicker({
  value,
  error,
  isReadOnly = false,
  firstOptionRef,
  onChange,
}: MoodPickerProps) {
  const name = useId()
  const errorId = useId()

  return (
    // The group carries the state: `required` radios report invalid on load.
    <fieldset
      role="radiogroup"
      aria-required="true"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="text-sm font-medium">Mood</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MOODS.map((mood, index) => (
          <label
            key={mood.value}
            className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-line bg-surface px-2 text-sm hover:bg-accent-soft has-checked:border-accent has-checked:bg-accent-soft has-checked:font-semibold has-checked:text-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent has-aria-disabled:cursor-not-allowed has-aria-disabled:opacity-60"
          >
            <input
              ref={index === 0 ? firstOptionRef : undefined}
              type="radio"
              name={name}
              value={mood.value}
              checked={value === mood.value}
              aria-disabled={isReadOnly || undefined}
              onChange={() => {
                if (!isReadOnly) onChange(mood.value)
              }}
              className="sr-only"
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
