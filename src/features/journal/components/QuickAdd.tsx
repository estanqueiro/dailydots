import { useState } from 'react'
import { Link } from 'react-router'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { useToday } from '../../../hooks/useToday'
import { formatEntryDate } from '../../../utils/date'
import { MoodLabel } from '../../mood/components/MoodLabel'
import { useEntryDraft } from '../hooks/useEntryDraft'
import { useSaveEntry } from '../hooks/useJournalEntries'
import { toSaveFailure } from '../services/errors'
import type { JournalEntry } from '../types'
import { JournalEntryForm } from './JournalEntryForm'
import { UnsavedChangesGuard } from './UnsavedChangesGuard'

interface QuickAddProps {
  entries: readonly JournalEntry[]
}

export function QuickAdd({ entries }: QuickAddProps) {
  const today = useToday()
  // Writing that began before midnight stays with the day it began.
  const [startedOn, setStartedOn] = useState<string | null>(null)
  const [usedSaved, setUsedSaved] = useState(false)
  const date = startedOn ?? today
  const saved = entries.find((entry) => entry.date === date)
  const draft = useEntryDraft(date, saved)
  const saveEntry = useSaveEntry()
  const justSaved = saveEntry.isSuccess && saveEntry.variables.date === date

  return (
    <section aria-labelledby="today-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="today-heading" className="text-xl font-semibold">
          {date === today ? 'Today' : 'Unsaved entry'}
        </h2>
        <p className="text-sm text-muted">{formatEntryDate(date)}</p>
      </div>
      {justSaved && !draft.isDirty && (
        <Notice tone="success" takeFocus>
          Entry saved.
        </Notice>
      )}
      {usedSaved && saved && !draft.isDirty && (
        <Notice takeFocus>Showing the saved version.</Notice>
      )}
      {saved && !draft.isDirty ? (
        <article className="rounded-lg border border-line bg-surface p-5">
          <p className="text-sm text-muted">
            <MoodLabel mood={saved.mood} />
          </p>
          <p className="mt-2 line-clamp-4 break-words whitespace-pre-wrap">
            {saved.text}
          </p>
          <Link
            to={`/new?date=${saved.date}`}
            className={`${buttonStyles()} mt-4`}
          >
            Edit this entry
          </Link>
        </article>
      ) : (
        <>
          {saved && !draft.hasConflict && (
            <Notice>
              An entry for this day is already saved. Saving will replace it.
            </Notice>
          )}
          <JournalEntryForm
            values={draft.values}
            rows={5}
            submitLabel="Save entry"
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
                      setStartedOn(null)
                      setUsedSaved(true)
                    },
                  }
                : undefined
            }
            saveAttempt={saveEntry.submittedAt}
            onChange={(values) => {
              setStartedOn(date)
              setUsedSaved(false)
              draft.setValues(values)
            }}
            onSubmit={(values) =>
              saveEntry.mutate(
                {
                  date,
                  ...values,
                  expectedUpdatedAt: draft.expectedUpdatedAt,
                },
                {
                  onSuccess: () => {
                    draft.discard()
                    setStartedOn(null)
                  },
                },
              )
            }
          />
        </>
      )}
      <UnsavedChangesGuard
        isDirty={draft.isDirty}
        isSameDraft={(next) => next.pathname === '/'}
        onDiscard={draft.discard}
      />
    </section>
  )
}
