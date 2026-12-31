import { createContext, useContext } from 'react'
import type { JournalFilters } from '../filterEntries'

export interface JournalFiltersState {
  readonly filters: JournalFilters
  readonly setFilters: (filters: JournalFilters) => void
}

export const JournalFiltersContext = createContext<JournalFiltersState | null>(
  null,
)

export function useJournalFilters(): JournalFiltersState {
  const state = useContext(JournalFiltersContext)
  if (!state) throw new Error('JournalFiltersProvider is missing')
  return state
}
