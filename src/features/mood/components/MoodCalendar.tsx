import { useState } from 'react'
import { Link } from 'react-router'
import { clsx } from 'clsx'
import { useToday } from '../../../hooks/useToday'
import {
  EARLIEST_ENTRY_DATE,
  parseEntryDate,
  toEntryDate,
  type EntryDate,
} from '../../../utils/date'
import type { JournalEntry } from '../../journal/types'
import { MOODS } from '../types'

interface MoodCalendarProps {
  entries: readonly JournalEntry[]
}

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function monthName(month: string): string {
  const date = parseEntryDate(`${month}-01`)
  return date
    ? new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(date)
    : month
}

function shiftMonth(month: string, amount: number): string {
  const date = parseEntryDate(`${month}-01`)
  if (!date) return month
  date.setMonth(date.getMonth() + amount)
  return toEntryDate(date).slice(0, 7)
}

function buildDays(month: string): Array<EntryDate | null> {
  const firstDate = parseEntryDate(`${month}-01`)
  if (!firstDate) return []

  const year = firstDate.getFullYear()
  const monthIndex = firstDate.getMonth()
  const leadingDays = firstDate.getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()

  return [
    ...(Array.from({ length: leadingDays }, () => null) satisfies Array<null>),
    ...Array.from({ length: daysInMonth }, (_, index) =>
      toEntryDate(new Date(year, monthIndex, index + 1, 12)),
    ),
  ]
}

export function MoodCalendar({ entries }: MoodCalendarProps) {
  const today = useToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const byDate = new Map(entries.map((entry) => [entry.date, entry]))
  const days = buildDays(month)
  const earliestMonth = EARLIEST_ENTRY_DATE.slice(0, 7)
  const latestMonth = today.slice(0, 7)

  function shift(amount: number): void {
    setMonth((currentMonth) => shiftMonth(currentMonth, amount))
  }

  return (
    <section
      aria-labelledby="mood-calendar-heading"
      className="mb-8 border-b border-line pb-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="mood-calendar-heading" className="text-xl font-semibold">
          Mood calendar
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="min-h-11 rounded-md border border-line px-3 text-sm hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
            disabled={month <= earliestMonth}
            onClick={() => shift(-1)}
            aria-label="Previous month"
          >
            Previous
          </button>
          <button
            type="button"
            className="min-h-11 rounded-md border border-line px-3 text-sm hover:bg-accent-soft"
            onClick={() => setMonth(latestMonth)}
            disabled={month === latestMonth}
          >
            Today
          </button>
          <button
            type="button"
            className="min-h-11 rounded-md border border-line px-3 text-sm hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
            disabled={month >= latestMonth}
            onClick={() => shift(1)}
            aria-label="Next month"
          >
            Next
          </button>
        </div>
      </div>

      <h3 className="mt-5 text-base font-semibold" aria-live="polite">
        {monthName(month)}
      </h3>

      <div
        className="mt-3 grid grid-cols-7 gap-px overflow-hidden rounded-md border border-line bg-line"
        role="grid"
        aria-label={`Mood calendar for ${monthName(month)}`}
      >
        {weekdayLabels.map((weekday) => (
          <div
            key={weekday}
            role="columnheader"
            className="bg-surface px-1 py-2 text-center text-xs font-medium text-muted sm:px-2"
          >
            <span className="sm:hidden" aria-hidden="true">
              {weekday.slice(0, 1)}
            </span>
            <span className="hidden sm:inline">{weekday}</span>
            <span className="sr-only sm:hidden">{weekday}</span>
          </div>
        ))}
        {days.map((date, index) => {
          if (date === null) {
            return (
              <div
                key={`empty-${index}`}
                role="gridcell"
                aria-hidden="true"
                className="min-h-16 bg-canvas sm:min-h-24"
              />
            )
          }

          const entry = byDate.get(date)
          const mood = MOODS.find((option) => option.value === entry?.mood)
          const dayNumber = Number(date.slice(-2))
          const formattedDate = parseEntryDate(date)?.toLocaleDateString(
            'en-US',
            {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            },
          )
          const isToday = date === today
          const isFuture = date > today

          const content = (
            <>
              <span
                className={clsx(
                  'flex size-6 items-center justify-center rounded-full text-xs font-medium sm:size-7 sm:text-sm',
                  isToday && 'bg-ink text-surface',
                )}
                aria-hidden="true"
              >
                {dayNumber}
              </span>
              {mood ? (
                <span
                  className="mt-auto flex max-w-full items-center gap-1 text-[10px] font-medium sm:text-xs"
                  aria-hidden="true"
                >
                  <span
                    className={clsx(
                      'size-2 shrink-0 rounded-full sm:size-2.5',
                      mood.dotClass,
                    )}
                  />
                  <span className="truncate">{mood.label}</span>
                </span>
              ) : null}
            </>
          )

          const className =
            'relative flex min-h-16 min-w-0 flex-col items-start p-1.5 text-left text-xs sm:min-h-24 sm:p-2'

          return (
            <div
              key={date}
              role="gridcell"
              className={clsx(
                'bg-surface',
                !isFuture && 'hover:bg-accent-soft',
              )}
            >
              {entry ? (
                <Link
                  to={`/journals/${date}`}
                  aria-label={`${formattedDate}: ${mood?.label ?? 'Mood'}, open entry`}
                  className={clsx(className, 'size-full')}
                >
                  {content}
                </Link>
              ) : isFuture ? (
                <div
                  aria-label={`${formattedDate}: no entry`}
                  className={clsx(className, 'text-muted')}
                >
                  {content}
                </div>
              ) : (
                <Link
                  to={`/new?date=${date}`}
                  aria-label={`${formattedDate}: no entry, add journal`}
                  className={clsx(className, 'size-full')}
                >
                  {content}
                </Link>
              )}
            </div>
          )
        })}
      </div>

      <ul
        className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted"
        aria-label="Mood key"
      >
        {MOODS.map((mood) => (
          <li key={mood.value} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={clsx('size-2.5 rounded-full', mood.dotClass)}
            />
            {mood.label}
          </li>
        ))}
      </ul>
    </section>
  )
}
