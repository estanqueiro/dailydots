import { parseEntryDate } from '../../../utils/date'
import { isMood } from '../../mood/types'
import type { JournalEntryInput } from '../types'

export function validateEntryInput({
  date,
  mood,
  text,
}: JournalEntryInput): void {
  if (!parseEntryDate(date)) throw new Error('Invalid entry date')
  if (!isMood(mood)) throw new Error('Invalid mood')
  if (text.trim() === '') throw new Error('Entry text is required')
}
