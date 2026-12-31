import type { EntryDate } from '../../utils/date'
import type { Mood } from '../mood/types'

export interface JournalEntry {
  /** Unique: there is at most one entry per calendar day. */
  readonly date: EntryDate
  readonly mood: Mood
  readonly text: string
  readonly createdAt: string
  readonly updatedAt: string
}

export interface JournalEntryInput extends Pick<
  JournalEntry,
  'date' | 'mood' | 'text'
> {
  /** `updatedAt` of the entry being replaced, or null if the day has none. */
  readonly expectedUpdatedAt: string | null
}

export interface JournalDraft {
  readonly mood: Mood | null
  readonly text: string
}
