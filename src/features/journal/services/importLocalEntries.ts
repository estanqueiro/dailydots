import { getSupabase, type DailydotsClient } from '../../../lib/supabase/client'
import { copyEntries, type CopyResult } from './copyEntries'
import { createLocalStorageJournalService } from './localStorageJournalService'

export type ImportResult = CopyResult

export interface LocalEntryImport {
  /** How many browser entries are waiting to be offered to this user. */
  pendingCount(userId: string): Promise<number>
  run(userId: string): Promise<ImportResult>
  dismiss(userId: string): void
}

// Records only that the offer was answered. The entries themselves are never
// changed or removed.
const KEY_PREFIX = 'dailydots.journal.import.'
const answeredKey = (userId: string) => `${KEY_PREFIX}${userId}`

// Once one user has taken the entries, they are not offered to another.
function wasImported(storage: Storage): boolean {
  return Array.from({ length: storage.length }, (_, i) => storage.key(i)).some(
    (key) => key?.startsWith(KEY_PREFIX) && storage.getItem(key) === 'imported',
  )
}

export function createLocalEntryImport(
  getClient: () => DailydotsClient = getSupabase,
  getStorage: () => Storage = () => window.localStorage,
): LocalEntryImport {
  const local = createLocalStorageJournalService(getStorage)

  return {
    async pendingCount(userId) {
      const storage = getStorage()
      if (storage.getItem(answeredKey(userId)) !== null) return 0
      if (wasImported(storage)) return 0
      return (await local.list(userId)).length
    },

    async run(userId) {
      const entries = await local.list(userId)
      const result = await copyEntries(getClient, userId, entries)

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
