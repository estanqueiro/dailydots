import { getSupabase, type DailydotsClient } from '../../../lib/supabase/client'
import { NetworkError } from '../../../lib/errors'
import { toStoredMood } from '../../mood/types'
import type { JournalEntry } from '../types'
import { createLocalStorageJournalService } from './localStorageJournalService'

const BATCH_SIZE = 200

export interface ImportResult {
  imported: number
  /** Days that already had a saved entry, which is left as it was. */
  skipped: number
  failed: number
}

export interface LocalEntryImport {
  /** How many browser entries are waiting to be offered to this user. */
  pendingCount(userId: string): Promise<number>
  run(userId: string): Promise<ImportResult>
  dismiss(userId: string): void
}

// Records only that the offer was answered. The entries themselves are never
// changed or removed.
const answeredKey = (userId: string) => `dailydots.journal.import.${userId}`

function toRow(entry: JournalEntry) {
  return {
    entry_date: entry.date,
    mood: toStoredMood(entry.mood),
    content: entry.text,
    created_at: entry.createdAt,
    updated_at: entry.updatedAt,
  }
}

export function createLocalEntryImport(
  getClient: () => DailydotsClient = getSupabase,
  getStorage: () => Storage = () => window.localStorage,
): LocalEntryImport {
  const local = createLocalStorageJournalService(getStorage)

  /** Returns how many rows were new, or null if the server refused them. */
  async function insertMissing(
    entries: JournalEntry[],
  ): Promise<number | null> {
    const { data, error, status } = await getClient()
      .from('journal_entries')
      .upsert(entries.map(toRow), {
        onConflict: 'user_id,entry_date',
        ignoreDuplicates: true,
      })
      .select('entry_date')
    if (status === 0) throw new NetworkError()
    return error ? null : data.length
  }

  return {
    async pendingCount(userId) {
      if (getStorage().getItem(answeredKey(userId)) !== null) return 0
      return (await local.list()).length
    },

    async run(userId) {
      const entries = await local.list()
      const result: ImportResult = { imported: 0, skipped: 0, failed: 0 }

      function count(inserted: number, attempted: number): void {
        result.imported += inserted
        result.skipped += attempted - inserted
      }

      for (let start = 0; start < entries.length; start += BATCH_SIZE) {
        const batch = entries.slice(start, start + BATCH_SIZE)
        const inserted = await insertMissing(batch)
        if (inserted !== null) {
          count(inserted, batch.length)
          continue
        }
        // One bad entry rejects its whole batch, so find it.
        for (const entry of batch) {
          const single = await insertMissing([entry])
          if (single === null) result.failed += 1
          else count(single, 1)
        }
      }

      // Left unanswered after a failure, so that the import can be run again.
      if (result.failed === 0) {
        getStorage().setItem(answeredKey(userId), 'imported')
      }
      return result
    },

    dismiss(userId) {
      getStorage().setItem(answeredKey(userId), 'dismissed')
    },
  }
}
