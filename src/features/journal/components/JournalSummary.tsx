import { Link } from 'react-router'
import { useToday } from '../../../hooks/useToday'
import { addDays, formatEntryDate } from '../../../utils/date'
import { MoodLabel } from '../../mood/components/MoodLabel'
import { getCurrentStreak } from '../journalStats'
import type { JournalEntry } from '../types'

interface JournalSummaryProps {
  entries: readonly JournalEntry[]
}

function countDays(count: number): string {
  return count === 1 ? '1 day' : `${count} days`
}

export function JournalSummary({ entries }: JournalSummaryProps) {
  const today = useToday()
  const month = today.slice(0, 7)
  const byDate = new Map(entries.map((entry) => [entry.date, entry]))
  const lastWeek = Array.from({ length: 7 }, (_, index) =>
    addDays(today, -index),
  )
  const stats = [
    { label: 'Total entries', value: String(entries.length) },
    {
      label: 'Current streak',
      value: countDays(getCurrentStreak(entries, today)),
    },
    {
      label: 'This month',
      value: countDays(
        entries.filter((entry) => entry.date.startsWith(month)).length,
      ),
    },
  ]

  return (
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="text-xl font-semibold">
        Summary
      </h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="border-l-2 border-line pl-3">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="text-2xl font-semibold">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-8 font-semibold">Mood, last 7 days</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {lastWeek.map((date) => {
          const entry = byDate.get(date)
          return (
            <li key={date}>
              <Link
                to={entry ? `/journals/${date}` : `/new?date=${date}`}
                className="flex min-h-11 items-center justify-between gap-4 px-2 text-sm hover:bg-accent-soft"
              >
                <span>{formatEntryDate(date, 'short')}</span>
                {entry ? (
                  <MoodLabel mood={entry.mood} />
                ) : (
                  <span className="text-muted">No entry</span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
