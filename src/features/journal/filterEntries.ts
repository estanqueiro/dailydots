import type { Mood } from '../mood/types'
import type { JournalEntry } from './types'

export interface JournalFilters {
  readonly query: string
  readonly mood: Mood | 'all'
}

export const NO_FILTERS: JournalFilters = { query: '', mood: 'all' }

export function hasActiveFilters({ query, mood }: JournalFilters): boolean {
  return query.trim() !== '' || mood !== 'all'
}

export function filterEntries(
  entries: readonly JournalEntry[],
  { query, mood }: JournalFilters,
): JournalEntry[] {
  const needle = query.trim().toLowerCase()
  return entries.filter(
    (entry) =>
      (mood === 'all' || entry.mood === mood) &&
      entry.text.toLowerCase().includes(needle),
  )
}
