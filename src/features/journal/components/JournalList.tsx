import { Link } from 'react-router'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { formatEntryDate, type EntryDate } from '../../../utils/date'
import { MoodLabel } from '../../mood/components/MoodLabel'
import type { JournalEntry } from '../types'

interface JournalListProps {
  entries: readonly JournalEntry[]
  onDelete: (date: EntryDate) => void
}

export function JournalList({ entries, onDelete }: JournalListProps) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {entries.map((entry) => {
        const date = formatEntryDate(entry.date)
        return (
          <li key={entry.date} className="py-5">
            <article>
              <h2 className="font-semibold">{date}</h2>
              <p className="mt-1 text-sm text-muted">
                <MoodLabel mood={entry.mood} />
              </p>
              <p className="mt-2 line-clamp-2 break-words">{entry.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  to={`/journals/${entry.date}`}
                  aria-label={`Open entry for ${date}`}
                  className={buttonStyles()}
                >
                  Open
                </Link>
                <Link
                  to={`/new?date=${entry.date}`}
                  aria-label={`Edit entry for ${date}`}
                  className={buttonStyles()}
                >
                  Edit
                </Link>
                <button
                  type="button"
                  aria-label={`Delete entry for ${date}`}
                  className={buttonStyles('danger')}
                  onClick={() => onDelete(entry.date)}
                >
                  Delete
                </button>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
