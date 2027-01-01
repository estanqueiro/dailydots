import { NetworkError } from '../../../lib/errors'
import type { DailydotsClient } from '../../../lib/supabase/client'
import { toStoredMood } from '../../mood/types'
import type { JournalEntry } from '../types'

const BATCH_SIZE = 200

export interface CopyResult {
  imported: number
  /** Days that already had a saved entry, which is left as it was. */
  skipped: number
  failed: number
}

/** Adds the entries for days that `ownerId` has not written about. */
export async function copyEntries(
  getClient: () => DailydotsClient,
  ownerId: string,
  entries: readonly JournalEntry[],
): Promise<CopyResult> {
  /** Returns how many rows were new, or null if the server refused them. */
  async function insertMissing(
    batch: readonly JournalEntry[],
  ): Promise<number | null> {
    const rows = batch.map((entry) => ({
      user_id: ownerId,
      entry_date: entry.date,
      mood: toStoredMood(entry.mood),
      content: entry.text,
      created_at: entry.createdAt,
      updated_at: entry.updatedAt,
    }))
    const { data, error, status } = await getClient()
      .from('journal_entries')
      .upsert(rows, {
        onConflict: 'user_id,entry_date',
        ignoreDuplicates: true,
      })
      .select('entry_date')
    if (status === 0) throw new NetworkError()
    return error ? null : data.length
  }

  const result: CopyResult = { imported: 0, skipped: 0, failed: 0 }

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

  return result
}
