import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteEntryDialog } from '../../features/journal/components/DeleteEntryDialog'
import { JournalData } from '../../features/journal/components/JournalData'
import { JournalFilterBar } from '../../features/journal/components/JournalFilterBar'
import { JournalList } from '../../features/journal/components/JournalList'
import { MoodCalendar } from '../../features/mood/components/MoodCalendar'
import { filterEntries } from '../../features/journal/filterEntries'
import { useJournalFilters } from '../../features/journal/hooks/useJournalFilters'
import { formatEntryDate, type EntryDate } from '../../utils/date'

export function JournalsPage() {
  const location = useLocation()
  const { filters, setFilters } = useJournalFilters()
  const [pendingDate, setPendingDate] = useState<EntryDate | null>(null)
  // Set by the entry page after it deletes an entry and returns here.
  const [deletedDate, setDeletedDate] = useState<EntryDate | null>(() => {
    const state: unknown = location.state
    return typeof state === 'object' &&
      state !== null &&
      'deletedDate' in state &&
      typeof state.deletedDate === 'string'
      ? state.deletedDate
      : null
  })

  return (
    <>
      <PageHeader title="My Journals">
        <Link to="/new" className={buttonStyles('primary')}>
          Add New Journal
        </Link>
      </PageHeader>
      {deletedDate && (
        <Notice key={deletedDate} tone="success" takeFocus>
          Deleted the entry for {formatEntryDate(deletedDate)}.
        </Notice>
      )}
      <JournalData>
        {(entries) => {
          if (entries.length > 0) {
            const matches = filterEntries(entries, filters)
            return (
              <>
                <MoodCalendar entries={entries} />
                <JournalFilterBar
                  filters={filters}
                  matchCount={matches.length}
                  totalCount={entries.length}
                  onChange={setFilters}
                />
                {matches.length > 0 && (
                  <JournalList entries={matches} onDelete={setPendingDate} />
                )}
              </>
            )
          }

          return (
            <>
              <MoodCalendar entries={entries} />
              <p className="text-muted">
                No entries yet. Use Add New Journal to write your first one.
              </p>
            </>
          )
        }}
      </JournalData>
      {pendingDate && (
        <DeleteEntryDialog
          date={pendingDate}
          onClose={() => setPendingDate(null)}
          onDeleted={() => {
            setDeletedDate(pendingDate)
            setPendingDate(null)
          }}
        />
      )}
    </>
  )
}
