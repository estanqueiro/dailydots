import { useState } from 'react'
import type { EntryDate } from '../../../utils/date'
import type { JournalDraft, JournalEntry } from '../types'

const emptyDraft: JournalDraft = { mood: null, text: '' }

interface EntryDraft {
  values: JournalDraft
  isDirty: boolean
  setValues: (values: JournalDraft) => void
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
  } | null>(null)

  const base: JournalDraft = saved ?? emptyDraft
  const edits = draft?.date === date ? draft.values : null

  return {
    values: edits ?? base,
    isDirty:
      edits !== null && (edits.mood !== base.mood || edits.text !== base.text),
    setValues: (values) => setDraft({ date, values }),
    moveTo: (nextDate) =>
      setDraft((current) => current && { ...current, date: nextDate }),
    discard: () => setDraft(null),
  }
}
