import { useQuery } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { UserIdContext } from '../hooks/useUserId'
import {
  ensureSession,
  getKnownUserId,
  subscribeToSignOut,
} from '../services/sessionService'

/** Renders the journal once there is a user who can own its entries. */
export function SessionGate({ children }: { children: ReactNode }) {
  const {
    data: userId,
    error,
    refetch,
  } = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: () => ensureSession(),
    initialData: () => getKnownUserId(),
    staleTime: Infinity,
    gcTime: Infinity,
  })
  const [hasRetried, setHasRetried] = useState(false)
  const [isSignedOut, setSignedOut] = useState(false)

  useEffect(() => {
    if (userId) return subscribeToSignOut(() => setSignedOut(true))
  }, [userId])

  if (!userId) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-12">
        <h1 className="text-2xl font-semibold">Daily Journal</h1>
        {error ? (
          <Notice tone="error" takeFocus={hasRetried}>
            <p>Your journal could not be opened. Check your connection.</p>
            {import.meta.env.DEV && <p className="mt-1">{error.message}</p>}
            <button
              type="button"
              className={`${buttonStyles()} mt-2`}
              onClick={() => {
                setHasRetried(true)
                void refetch()
              }}
            >
              Try again
            </button>
          </Notice>
        ) : (
          <p role="status">Opening your journal…</p>
        )}
      </main>
    )
  }

  return (
    <UserIdContext value={userId}>
      {isSignedOut && (
        <div className="p-4">
          <Notice tone="error">
            Your session has ended, so changes cannot be saved. Copy any unsaved
            writing, then reload the page.
          </Notice>
        </div>
      )}
      {children}
    </UserIdContext>
  )
}
