import type { ReactNode } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { NetworkError } from '../../../lib/errors'
import { useJournalEntries } from '../hooks/useJournalEntries'
import type { JournalEntry } from '../types'

interface JournalDataProps {
  children: (entries: JournalEntry[]) => ReactNode
}

/** Renders the loading and error states shared by every journal page. */
export function JournalData({ children }: JournalDataProps) {
  const { data, error, isError, refetch } = useJournalEntries()

  // Loaded content stays mounted on a failed refresh, so drafts survive it.
  return (
    <>
      {isError && (
        <Notice tone="error">
          <p>
            {error instanceof NetworkError
              ? 'Your journal could not be reached. Check your connection. Nothing has been changed.'
              : 'Your journal could not be read. Nothing has been changed.'}
          </p>
          <button
            type="button"
            className={`${buttonStyles()} mt-2`}
            onClick={() => void refetch()}
          >
            Try again
          </button>
        </Notice>
      )}
      {data
        ? children(data)
        : !isError && <p role="status">Loading your journal…</p>}
    </>
  )
}
