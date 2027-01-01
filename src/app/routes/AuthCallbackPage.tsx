import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../features/auth/hooks/useAuth'

/** Where the links in confirmation and password reset emails arrive. */
export function AuthCallbackPage() {
  const { state, actions } = useAuth()
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const flow = new URLSearchParams(search).get('flow')
  // Supabase reports a used or expired link here and keeps any old session.
  const linkFailed = [search, hash.replace(/^#/, '')].some((part) =>
    new URLSearchParams(part).has('error'),
  )
  // A query rather than a mutation: it runs once on arrival, even when React
  // mounts the page twice in development.
  const refresh = useQuery({
    queryKey: ['auth', 'callback'],
    queryFn: async () => {
      await actions.refresh()
      return true
    },
    enabled: !linkFailed,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  })

  const isConfirmed = refresh.isSuccess && state.status === 'account'

  useEffect(() => {
    if (!isConfirmed) return
    void navigate(flow === 'signup' ? '/' : '/set-password', { replace: true })
  }, [isConfirmed, flow, navigate])

  return (
    <>
      <PageHeader title="Email link" />
      {linkFailed ? (
        <Notice tone="error">
          That link has expired or was already used.{' '}
          {flow === 'recovery'
            ? 'Request a new one.'
            : 'Try signing in, or create the account again for a new link.'}
        </Notice>
      ) : refresh.isError ? (
        <Notice tone="error">
          <p>Your email could not be checked. Check your connection.</p>
          <button
            type="button"
            className={`${buttonStyles()} mt-2`}
            onClick={() => void refresh.refetch()}
          >
            Try again
          </button>
        </Notice>
      ) : refresh.isSuccess && !isConfirmed ? (
        <Notice>
          This browser is not signed in to a confirmed account yet. If you have
          confirmed your email, sign in.
        </Notice>
      ) : (
        <p role="status">Checking your link…</p>
      )}
      <ul className="flex flex-col gap-2 text-sm">
        <li>
          <Link to="/sign-in" className="font-medium text-accent underline">
            Sign in
          </Link>
        </li>
        <li>
          <Link
            to="/forgot-password"
            className="font-medium text-accent underline"
          >
            Request a password link
          </Link>
        </li>
      </ul>
    </>
  )
}
