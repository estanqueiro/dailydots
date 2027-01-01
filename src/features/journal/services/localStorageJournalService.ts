import {
  parseEntryDate,
  toEntryDate,
  type EntryDate,
} from '../../../utils/date'
import { isMood, upgradeMood } from '../../mood/types'
import type { JournalEntry } from '../types'
import { JournalConflictError } from './errors'
import type { JournalService } from './types'
import { validateEntryInput } from './validateEntryInput'

export const STORAGE_KEY = 'dailydots.journal.v1'

function isJournalEntry(value: unknown): value is JournalEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'date' in value &&
    typeof value.date === 'string' &&
    parseEntryDate(value.date) !== null &&
    'mood' in value &&
    isMood(value.mood) &&
    'text' in value &&
    typeof value.text === 'string' &&
    'createdAt' in value &&
    typeof value.createdAt === 'string' &&
    'updatedAt' in value &&
    typeof value.updatedAt === 'string'
  )
}

function upgradeEntry(value: unknown): unknown {
  return typeof value === 'object' && value !== null && 'mood' in value
    ? { ...value, mood: upgradeMood(value.mood) }
    : value
}

// Throws instead of falling back to an empty journal, so that unreadable data
// is never overwritten by the next save.
function parseEntries(raw: string): Map<EntryDate, JournalEntry> {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    // The parser's message can quote journal text, so it is not propagated.
    throw new Error('Stored journal data is not valid JSON')
  }
  const upgraded = Array.isArray(data) ? data.map(upgradeEntry) : null
  if (!upgraded?.every(isJournalEntry)) {
    throw new Error('Stored journal data has an unexpected shape')
  }
  const entries = new Map(upgraded.map((entry) => [entry.date, entry]))
  if (entries.size !== upgraded.length) {
    throw new Error('Stored journal data has more than one entry for a day')
  }
  return entries
}

// Browser storage has no users, so owner ids are ignored.
export function createLocalStorageJournalService(
  getStorage: () => Storage = () => window.localStorage,
): JournalService {
  function read(): Map<EntryDate, JournalEntry> {
    const raw = getStorage().getItem(STORAGE_KEY)
    return raw === null ? new Map() : parseEntries(raw)
  }

  function write(entries: Map<EntryDate, JournalEntry>): void {
    getStorage().setItem(STORAGE_KEY, JSON.stringify([...entries.values()]))
  }

  return {
    async list() {
      return [...read().values()].sort((a, b) => b.date.localeCompare(a.date))
    },

    async save(_ownerId, input) {
      validateEntryInput(input)
      const { date, mood, text, expectedUpdatedAt } = input

      const entries = read()
      const existing = entries.get(date)
      if ((existing?.updatedAt ?? null) !== expectedUpdatedAt) {
        if (existing?.mood === mood && existing.text === text) return existing
        throw new JournalConflictError()
      }
      // Existing entries stay editable even after travelling to an earlier time zone.
      if (!existing && date > toEntryDate(new Date())) {
        throw new Error('Entries cannot be dated in the future')
      }

      const now = new Date().toISOString()
      const entry: JournalEntry = {
        date,
        mood,
        text,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      write(entries.set(date, entry))
      return entry
    },

    async remove(_ownerId, date) {
      const entries = read()
      if (entries.delete(date)) write(entries)
    },

    subscribe(onChange) {
      function handleStorage(event: StorageEvent): void {
        if (event.key === STORAGE_KEY || event.key === null) onChange()
      }
      window.addEventListener('storage', handleStorage)
      return () => window.removeEventListener('storage', handleStorage)
    },
  }
}
