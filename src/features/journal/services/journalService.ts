import {
  createLocalEntryImport,
  type LocalEntryImport,
} from './importLocalEntries'
import { createSupabaseJournalService } from './supabaseJournalService'
import type { JournalService } from './types'

export const journalService: JournalService = createSupabaseJournalService()

export const localEntryImport: LocalEntryImport = createLocalEntryImport()
