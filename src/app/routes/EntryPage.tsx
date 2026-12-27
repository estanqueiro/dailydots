import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteEntryDialog } from '../../features/journal/components/DeleteEntryDialog'
import { JournalData } from '../../features/journal/components/JournalData'
import { readNavigationState } from '../../features/journal/navigationState'
import { MoodLabel } from '../../features/mood/components/MoodLabel'
import { formatEntryDate, type EntryDate } from '../../utils/date'

export function EntryPage() {
  const { date = '' } = useParams()
  const navigate = useNavigate()
  const { saved } = readNavigationState(useLocation().state)
  const [pendingDate, setPendingDate] = useState<EntryDate | null>(null)

  return (
    <>
      <JournalData>
        {(entries) => {
          const entry = entries.find((candidate) => candidate.date === date)
          if (!entry) {
            return (
              <>
                <PageHeader
                  title="Entry not found"
                  subtitle="There is no entry for this date."
                />
                <Link to="/journals" className={`${buttonStyles()} self-start`}>
                  Back to My Journals
                </Link>
              </>
            )
          }
          return (
            <article className="flex flex-col gap-6">
              <Link to="/journals" className="self-start text-sm underline">
                Back to My Journals
              </Link>
              {saved && <Notice tone="success">Entry saved.</Notice>}
              <PageHeader title={formatEntryDate(entry.date)} />
              <p className="text-muted">
                Mood: <MoodLabel mood={entry.mood} />
              </p>
              <p className="border-t border-line pt-6 leading-8 break-words whitespace-pre-wrap">
                {entry.text}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/new?date=${entry.date}`}
                  className={buttonStyles('primary')}
                >
                  Edit entry
                </Link>
                <button
                  type="button"
                  className={buttonStyles('danger')}
                  onClick={() => setPendingDate(entry.date)}
                >
                  Delete entry
                </button>
              </div>
            </article>
          )
        }}
      </JournalData>
      {pendingDate && (
        <DeleteEntryDialog
          date={pendingDate}
          onClose={() => setPendingDate(null)}
          onDeleted={() =>
            void navigate('/journals', {
              replace: true,
              state: { deletedDate: pendingDate },
            })
          }
        />
      )}
    </>
  )
}
