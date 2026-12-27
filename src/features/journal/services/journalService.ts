import { createLocalStorageJournalService } from './localStorageJournalService'
import type { JournalService } from './types'

// The single place to change when moving to Supabase.
export const journalService: JournalService = createLocalStorageJournalService()
