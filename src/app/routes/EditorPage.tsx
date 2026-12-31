import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntryDateField } from '../../features/journal/components/EntryDateField'
import { JournalData } from '../../features/journal/components/JournalData'
import { JournalEntryForm } from '../../features/journal/components/JournalEntryForm'
import { UnsavedChangesGuard } from '../../features/journal/components/UnsavedChangesGuard'
import { useEntryDraft } from '../../features/journal/hooks/useEntryDraft'
import { useSaveEntry } from '../../features/journal/hooks/useJournalEntries'
import { toSaveFailure } from '../../features/journal/services/errors'
import type { JournalEntry } from '../../features/journal/types'
import { useToday } from '../../hooks/useToday'
import { parseEntryDate, type EntryDate } from '../../utils/date'

export function EditorPage() {
  return (
    <JournalData>{(entries) => <EntryEditor entries={entries} />}</JournalData>
  )
}

function EntryEditor({ entries }: { entries: readonly JournalEntry[] }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const today = useToday()
  // Pinned so that the date does not change under the writer at midnight.
  const [openedOn] = useState(today)
  const date = searchParams.get('date') ?? openedOn
  const findEntry = (value: EntryDate) =>
    entries.find((entry) => entry.date === value)
  const isSelectable = (value: EntryDate) =>
    parseEntryDate(value) !== null &&
    (value <= today || findEntry(value) !== undefined)

  const saved = findEntry(date)
  const draft = useEntryDraft(date, saved)
  const saveEntry = useSaveEntry()

  if (!isSelectable(date)) {
    return (
      <>
        <PageHeader
          title="Add New Journal"
          subtitle="That date cannot be used. Entries are for today or earlier."
        />
        <Link to="/new" className={`${buttonStyles()} self-start`}>
          Write today's entry
        </Link>
      </>
    )
  }

  function changeDate(nextDate: EntryDate): void {
    // A new draft can move to another empty day without overwriting anything.
    const keepsDraft = !saved && !findEntry(nextDate)
    if (keepsDraft) draft.moveTo(nextDate)
    // Each date starts from its own saved state and earns its own status.
    saveEntry.reset()
    void navigate(`/new?date=${nextDate}`, {
      replace: true,
      state: { keepsDraft },
    })
  }

  return (
    <>
      <PageHeader title={saved ? 'Edit Journal' : 'Add New Journal'} />
      <EntryDateField
        date={date}
        max={today}
        disabled={saveEntry.isPending}
        isSelectable={isSelectable}
        onSelect={changeDate}
      />
      {saved && (
        <Notice>
          You already have an entry for this date. Saving will update it.
        </Notice>
      )}
      <JournalEntryForm
        key={date}
        values={draft.values}
        submitLabel={saved ? 'Update entry' : 'Save entry'}
        isSaving={saveEntry.isPending}
        saveFailure={toSaveFailure(saveEntry.error)}
        conflict={
          draft.hasConflict
            ? {
                saved,
                onKeepDraft: () => {
                  draft.rebase()
                  saveEntry.reset()
                },
                onDiscardDraft: () => {
                  draft.discard()
                  saveEntry.reset()
                },
              }
            : undefined
        }
        saveAttempt={saveEntry.submittedAt}
        onChange={draft.setValues}
        onSubmit={(values) =>
          saveEntry.mutate(
            { date, ...values, expectedUpdatedAt: draft.expectedUpdatedAt },
            {
              onSuccess: () =>
                void navigate(`/journals/${date}`, { state: { saved: true } }),
            },
          )
        }
      />
      <UnsavedChangesGuard
        isDirty={draft.isDirty}
        isSameDraft={(next) =>
          next.pathname === '/new' &&
          (new URLSearchParams(next.search).get('date') ?? openedOn) === date
        }
        onDiscard={draft.discard}
      />
    </>
  )
}
