import { addDays, type EntryDate } from '../../utils/date'
import type { JournalEntry } from './types'

/** Consecutive days with an entry. An unwritten today does not break it. */
export function getCurrentStreak(
  entries: readonly JournalEntry[],
  today: EntryDate,
): number {
  const dates = new Set(entries.map((entry) => entry.date))
  let day = dates.has(today) ? today : addDays(today, -1)
  let streak = 0
  while (dates.has(day)) {
    streak += 1
    day = addDays(day, -1)
  }
  return streak
}
