import { useId, useRef } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { isMood, MOODS } from '../../mood/types'
import {
  hasActiveFilters,
  NO_FILTERS,
  type JournalFilters,
} from '../filterEntries'

interface JournalFilterBarProps {
  filters: JournalFilters
  matchCount: number
  totalCount: number
  onChange: (filters: JournalFilters) => void
}

const fieldStyles =
  'mt-2 block min-h-11 w-full rounded-md border border-control bg-surface px-3'

export function JournalFilterBar({
  filters,
  matchCount,
  totalCount,
  onChange,
}: JournalFilterBarProps) {
  const searchId = useId()
  const moodId = useId()
  const searchRef = useRef<HTMLInputElement>(null)
  const isFiltering = hasActiveFilters(filters)

  function clearFilters(): void {
    onChange(NO_FILTERS)
    // The clear button is about to be removed, so focus needs a new home.
    searchRef.current?.focus()
  }

  return (
    <search className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="sm:flex-1">
          <label htmlFor={searchId} className="block text-sm font-medium">
            Search entries
          </label>
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            autoComplete="off"
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
            className={fieldStyles}
          />
        </div>
        <div className="sm:w-40">
          <label htmlFor={moodId} className="block text-sm font-medium">
            Mood
          </label>
          <select
            id={moodId}
            value={filters.mood}
            onChange={(event) => {
              const { value } = event.target
              onChange({ ...filters, mood: isMood(value) ? value : 'all' })
            }}
            className={fieldStyles}
          >
            <option value="all">All moods</option>
            {MOODS.map((mood) => (
              // The label keeps screen readers from reading the emoji's name.
              <option
                key={mood.value}
                value={mood.value}
                aria-label={mood.label}
              >
                {`${mood.emoji} ${mood.label}`}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        {/* Stays mounted so that screen readers announce each change. */}
        <p role="status" className="text-sm text-muted">
          {isFiltering &&
            (matchCount === 0
              ? 'No entries match your search.'
              : `Showing ${matchCount} of ${totalCount} ${totalCount === 1 ? 'entry' : 'entries'}`)}
        </p>
        {isFiltering && (
          <button
            type="button"
            className={buttonStyles()}
            onClick={clearFilters}
          >
            Clear filters
          </button>
        )}
      </div>
    </search>
  )
}
