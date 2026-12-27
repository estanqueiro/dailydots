import type { EntryDate } from '../../../utils/date'
import type { JournalEntry, JournalEntryInput } from '../types'

/** Storage contract. The UI depends only on this, never on a backend. */
export interface JournalService {
  /** Newest first. */
  list(): Promise<JournalEntry[]>
  /** Creates the entry for `input.date`, or updates it if one exists. */
  save(input: JournalEntryInput): Promise<JournalEntry>
  remove(date: EntryDate): Promise<void>
  /** Notifies about changes made elsewhere, such as another tab. */
  subscribe(onChange: () => void): () => void
}
