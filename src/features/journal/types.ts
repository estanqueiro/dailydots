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

export type JournalEntryInput = Pick<JournalEntry, 'date' | 'mood' | 'text'>

export interface JournalDraft {
  readonly mood: Mood | null
  readonly text: string
}
