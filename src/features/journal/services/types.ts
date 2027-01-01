import type { EntryDate } from '../../../utils/date'
import type { JournalEntry, JournalEntryInput } from '../types'

/**
 * Storage contract. The UI depends only on this, never on a backend.
 * `ownerId` stops work begun by one user landing in another's journal; it does
 * not grant access, which the backend decides.
 */
export interface JournalService {
  /** Newest first. */
  list(ownerId: string): Promise<JournalEntry[]>
  /**
   * Creates the entry for `input.date`, or updates it if one exists. Rejects
   * with `JournalConflictError` if the saved entry does not match
   * `input.expectedUpdatedAt`, unless it already has the same mood and text.
   */
  save(ownerId: string, input: JournalEntryInput): Promise<JournalEntry>
  remove(ownerId: string, date: EntryDate): Promise<void>
  /** Notifies about changes made elsewhere, such as another tab. */
  subscribe(onChange: () => void): () => void
}
