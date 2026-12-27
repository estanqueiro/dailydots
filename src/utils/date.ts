/** A local calendar day in `YYYY-MM-DD` form. */
export type EntryDate = string

export const EARLIEST_ENTRY_DATE: EntryDate = '1900-01-01'

// Built from local date parts: toISOString() would shift the day by time zone.
export function toEntryDate(date: Date): EntryDate {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseEntryDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match || value < EARLIEST_ENTRY_DATE) return null

  const [, year, month, day] = match
  // Noon keeps day arithmetic clear of daylight-saving transitions.
  const date = new Date(Number(year), Number(month) - 1, Number(day), 12)
  return toEntryDate(date) === value ? date : null
}

function requireDate(value: EntryDate): Date {
  const date = parseEntryDate(value)
  if (!date) throw new Error('Invalid entry date')
  return date
}

export function addDays(value: EntryDate, days: number): EntryDate {
  const date = requireDate(value)
  date.setDate(date.getDate() + days)
  return toEntryDate(date)
}

const longFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const shortFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

export function formatEntryDate(
  value: EntryDate,
  length: 'long' | 'short' = 'long',
): string {
  const format = length === 'long' ? longFormat : shortFormat
  return format.format(requireDate(value))
}
