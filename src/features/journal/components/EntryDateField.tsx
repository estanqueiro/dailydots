import { useId, useRef, useState } from 'react'
import {
  addDays,
  EARLIEST_ENTRY_DATE,
  formatEntryDate,
  type EntryDate,
} from '../../../utils/date'

interface EntryDateFieldProps {
  date: EntryDate
  max: EntryDate
  disabled: boolean
  isSelectable: (value: string) => boolean
  onSelect: (date: EntryDate) => void
}

export function EntryDateField({
  date,
  max,
  disabled,
  isSelectable,
  onSelect,
}: EntryDateFieldProps) {
  const inputId = useId()
  const errorId = useId()
  // What the field shows while it differs from the page's date.
  const [shown, setShown] = useState<string | null>(null)
  const [isRejected, setIsRejected] = useState(false)
  // Typed dates pass through unintended days ("1" on the way to "12"), so they
  // apply on Enter or blur. Picker selections apply immediately.
  const isTyping = useRef(false)
  const recentDates = Array.from({ length: 8 }, (_, index) =>
    addDays(max, -index),
  ).filter((value) => value >= EARLIEST_ENTRY_DATE)

  function commit(value: string): void {
    isTyping.current = false
    if (!isSelectable(value)) {
      setIsRejected(value !== '')
    } else if (value !== date) {
      onSelect(value)
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium">
        Date
      </label>
      <input
        id={inputId}
        type="date"
        min={EARLIEST_ENTRY_DATE}
        max={max}
        value={shown ?? date}
        disabled={disabled}
        aria-invalid={isRejected}
        aria-describedby={isRejected ? errorId : undefined}
        onPointerDown={() => {
          isTyping.current = false
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit(event.currentTarget.value)
          else if (/^(\d|Arrow.+|Backspace|Delete)$/.test(event.key)) {
            isTyping.current = true
          }
        }}
        onChange={(event) => {
          setShown(event.target.value)
          setIsRejected(false)
          if (!isTyping.current) commit(event.target.value)
        }}
        onBlur={(event) => {
          if (isTyping.current) commit(event.target.value)
          setShown(null)
        }}
        className="mt-2 min-h-11 rounded-md border border-control bg-surface px-3"
      />
      {isRejected && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          That date cannot be used. Choose today or an earlier date.
        </p>
      )}
      {recentDates.length > 0 && (
        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-muted">
            Quick Date Select
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {recentDates.map((value, index) => {
              const [weekday, shortDate] = formatEntryDate(
                value,
                'short',
              ).split(', ')
              const label =
                index === 0 ? 'Today' : index === 1 ? 'Yesterday' : shortDate

              return (
                <button
                  key={value}
                  type="button"
                  disabled={disabled || !isSelectable(value)}
                  aria-label={
                    index < 2
                      ? `${label}, ${formatEntryDate(value)}`
                      : formatEntryDate(value)
                  }
                  aria-current={value === date ? 'date' : undefined}
                  onClick={() => {
                    setShown(null)
                    setIsRejected(false)
                    commit(value)
                  }}
                  className={`flex min-h-13 flex-col items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 ${
                    value === date
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-surface text-ink hover:bg-accent-soft'
                  }`}
                >
                  <span className="text-xs font-normal text-muted">
                    {weekday}
                  </span>
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}
    </div>
  )
}
