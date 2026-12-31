import { useState } from 'react'
import type { EntryDate } from '../../../utils/date'
import type { JournalDraft, JournalEntry } from '../types'

const emptyDraft: JournalDraft = { mood: null, text: '' }

const isSame = (a: JournalDraft, b: JournalDraft) =>
  a.mood === b.mood && a.text === b.text

interface EntryDraft {
  values: JournalDraft
  isDirty: boolean
  /** `updatedAt` of the version these values were written against. */
  expectedUpdatedAt: string | null
  /** Whether the saved entry changed or disappeared since writing began. */
  hasConflict: boolean
  setValues: (values: JournalDraft) => void
  /** Keeps the writing, to replace what is now saved. */
  rebase: () => void
  /** Moves the writing to a day that has no entry. */
  moveTo: (date: EntryDate) => void
  discard: () => void
}

/** Unsaved edits for one day, layered over whatever is saved for that day. */
export function useEntryDraft(
  date: EntryDate,
  saved: JournalEntry | undefined,
): EntryDraft {
  const [draft, setDraft] = useState<{
    date: EntryDate
    values: JournalDraft
    baseUpdatedAt: string | null
  } | null>(null)

  const base: JournalDraft = saved ?? emptyDraft
  const savedUpdatedAt = saved?.updatedAt ?? null
  const current = draft?.date === date ? draft : null
  const isDirty = current !== null && !isSame(current.values, base)
  const expectedUpdatedAt = current ? current.baseUpdatedAt : savedUpdatedAt

  return {
    values: current?.values ?? base,
    isDirty,
    expectedUpdatedAt,
    hasConflict: isDirty && expectedUpdatedAt !== savedUpdatedAt,
    setValues: (values) =>
      setDraft(
        isSame(values, base)
          ? null
          : { date, values, baseUpdatedAt: expectedUpdatedAt },
      ),
    rebase: () =>
      setDraft(
        (previous) =>
          previous && { ...previous, baseUpdatedAt: savedUpdatedAt },
      ),
    moveTo: (nextDate) =>
      setDraft(
        (previous) =>
          previous && { ...previous, date: nextDate, baseUpdatedAt: null },
      ),
    discard: () => setDraft(null),
  }
}
