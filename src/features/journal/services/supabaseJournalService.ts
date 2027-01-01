import { NetworkError } from '../../../lib/errors'
import { getSupabase, type DailydotsClient } from '../../../lib/supabase/client'
import type { Database } from '../../../lib/supabase/database.types'
import { parseEntryDate, toEntryDate } from '../../../utils/date'
import { fromStoredMood, toStoredMood } from '../../mood/types'
import type { JournalEntry, JournalEntryInput } from '../types'
import { JournalConflictError } from './errors'
import type { JournalService } from './types'
import { validateEntryInput } from './validateEntryInput'

const TABLE = 'journal_entries'
const COLUMNS = 'entry_date, mood, content, created_at, updated_at'
// The Data API returns at most this many rows per request by default.
const PAGE_SIZE = 1000

type EntryRow = Pick<
  Database['public']['Tables']['journal_entries']['Row'],
  'entry_date' | 'mood' | 'content' | 'created_at' | 'updated_at'
>

function toEntry(row: EntryRow): JournalEntry {
  const mood = fromStoredMood(row.mood)
  if (!parseEntryDate(row.entry_date) || !mood) {
    throw new Error('Saved journal data has an unexpected shape')
  }
  return {
    date: row.entry_date,
    mood,
    text: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// Only the codes are kept: messages and details can quote journal text.
function toJournalError(error: { code: string }, status: number): Error {
  // supabase-js reports a failed or timed out fetch as status 0.
  if (status === 0) return new NetworkError()
  return new Error(`The journal request failed (${error.code || status})`)
}

export function createSupabaseJournalService(
  getClient: () => DailydotsClient = getSupabase,
): JournalService {
  // A save can succeed while its response is lost. Retrying it then finds a
  // newer entry that already says what the writer wants.
  async function resolveConflict(
    ownerId: string,
    { date, mood, text }: JournalEntryInput,
  ): Promise<JournalEntry> {
    const { data, error, status } = await getClient()
      .from(TABLE)
      .select(COLUMNS)
      .eq('user_id', ownerId)
      .eq('entry_date', date)
      .maybeSingle()
    if (error) throw toJournalError(error, status)
    if (data?.mood === toStoredMood(mood) && data.content === text) {
      return toEntry(data)
    }
    throw new JournalConflictError()
  }

  return {
    async list(ownerId) {
      const rows: EntryRow[] = []
      for (;;) {
        const { data, error, status, count } = await getClient()
          .from(TABLE)
          .select(COLUMNS, { count: 'exact' })
          .eq('user_id', ownerId)
          .order('entry_date', { ascending: false })
          .range(rows.length, rows.length + PAGE_SIZE - 1)
        if (error) throw toJournalError(error, status)
        rows.push(...data)
        if (data.length === 0 || rows.length >= (count ?? 0)) break
      }
      return rows.map(toEntry)
    },

    async save(ownerId, input) {
      validateEntryInput(input)
      const { date, mood, text, expectedUpdatedAt } = input

      if (expectedUpdatedAt === null) {
        if (date > toEntryDate(new Date())) {
          throw new Error('Entries cannot be dated in the future')
        }
        const { data, error, status } = await getClient()
          .from(TABLE)
          .insert({
            user_id: ownerId,
            entry_date: date,
            mood: toStoredMood(mood),
            content: text,
          })
          .select(COLUMNS)
          .single()
        // Unique violation: the day already has an entry.
        if (error?.code === '23505') return resolveConflict(ownerId, input)
        if (error) throw toJournalError(error, status)
        return toEntry(data)
      }

      const { data, error, status } = await getClient()
        .from(TABLE)
        .update({ mood: toStoredMood(mood), content: text })
        .eq('user_id', ownerId)
        .eq('entry_date', date)
        .eq('updated_at', expectedUpdatedAt)
        .select(COLUMNS)
        .maybeSingle()
      if (error) throw toJournalError(error, status)
      return data ? toEntry(data) : resolveConflict(ownerId, input)
    },

    async remove(ownerId, date) {
      const { error, status } = await getClient()
        .from(TABLE)
        .delete()
        .eq('user_id', ownerId)
        .eq('entry_date', date)
      if (error) throw toJournalError(error, status)
    },

    // Refetching on window focus covers changes from other tabs and devices.
    subscribe() {
      return () => {}
    },
  }
}
