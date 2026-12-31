import { useMemo, useState, type ReactNode } from 'react'
import { NO_FILTERS } from '../filterEntries'
import { JournalFiltersContext } from '../hooks/useJournalFilters'

interface JournalFiltersProviderProps {
  children: ReactNode
}

// Held in memory only: search text can quote private journal content, so it
// must not reach the URL or browser storage.
export function JournalFiltersProvider({
  children,
}: JournalFiltersProviderProps) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const state = useMemo(() => ({ filters, setFilters }), [filters])
  return <JournalFiltersContext value={state}>{children}</JournalFiltersContext>
}
