import { Navigate, Outlet, useLocation } from 'react-router'
import { JournalFiltersProvider } from '../../journal/components/JournalFiltersProvider'
import { useAuth } from '../hooks/useAuth'
import { readReturnPath } from '../returnPath'

// These only decide what to show. Row Level Security is what protects data.

function ToSignIn() {
  const { pathname, search } = useLocation()
  return <Navigate to="/sign-in" replace state={{ from: pathname + search }} />
}

export function RequireSession() {
  const { state } = useAuth()
  if (!('userId' in state)) return <ToSignIn />
  return (
    <JournalFiltersProvider key={state.userId}>
      <Outlet />
    </JournalFiltersProvider>
  )
}

export function GuestOrSignedOut() {
  const { state } = useAuth()
  const location = useLocation()
  if (state.status === 'account') {
    return <Navigate to={readReturnPath(location.state)} replace />
  }
  return <Outlet />
}

export function RequireAccount() {
  const { state } = useAuth()
  if (state.status === 'signedOut') return <ToSignIn />
  if (state.status === 'guest') return <Navigate to="/sign-up" replace />
  return <Outlet />
}
