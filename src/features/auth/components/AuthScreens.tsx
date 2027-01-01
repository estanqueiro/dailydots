import { Outlet } from 'react-router'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { useAuth } from '../hooks/useAuth'

/**
 * Holds every route back until the session is known, so that no guard
 * redirects while it is still loading.
 */
export function AuthScreens() {
  const { state } = useAuth()

  if (state.status === 'loading' || state.status === 'error') {
    return (
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-12">
        <h1 className="text-2xl font-semibold">Daily Journal</h1>
        {state.status === 'error' ? (
          // Remounted by each retry, so that a repeated failure takes focus.
          <Notice tone="error">
            <p>Your journal could not be opened. Check your connection.</p>
            {import.meta.env.DEV && (
              <p className="mt-1">{state.error.message}</p>
            )}
            <button
              type="button"
              className={`${buttonStyles()} mt-2`}
              onClick={state.retry}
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
    <>
      {state.status === 'interrupted' && (
        <div className="p-4">
          <Notice tone="error">
            <p>
              {state.reason === 'ended'
                ? 'Your session has ended, so changes cannot be saved.'
                : 'Another account signed in, so changes cannot be saved here.'}{' '}
              Copy any unsaved writing, then reload the page.
            </p>
            <button
              type="button"
              className={`${buttonStyles()} mt-2`}
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </Notice>
        </div>
      )}
      <Outlet />
    </>
  )
}
