import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'
import { readReturnPath } from '../../features/auth/returnPath'
import { AuthFailure } from '../../features/auth/services/authErrors'
import { entriesKey } from '../../features/journal/hooks/useJournalEntries'
import { copyEntries } from '../../features/journal/services/copyEntries'
import { journalService } from '../../features/journal/services/journalService'
import type { DailydotsClient } from '../../lib/supabase/client'

export function SignInPage() {
  const { state, actions } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const guestId = state.status === 'guest' ? state.userId : undefined
  const guestEntries = useQuery({
    queryKey: entriesKey(guestId ?? ''),
    queryFn: () => journalService.list(guestId ?? ''),
    enabled: guestId !== undefined,
  })
  const [shouldCopy, setShouldCopy] = useState(true)
  const count = guestId ? (guestEntries.data?.length ?? 0) : 0

  async function copyAndDescribe(
    ownerId: string,
    client: DailydotsClient,
    userId: string,
  ): Promise<string> {
    // Read again while still the guest, in case anything has changed.
    const entries = await journalService.list(ownerId)
    const result = await copyEntries(() => client, userId, entries)
    if (result.failed > 0) throw new AuthFailure('copy_failed')
    return `Signed in. Guest entries copied: ${result.imported}. Left out because your account already had that day: ${result.skipped}.`
  }

  const signIn = useAuthAction(
    ({ email, password }: { email: string; password: string }) =>
      actions.signIn(
        email,
        password,
        guestId && count > 0 && shouldCopy
          ? (client, userId) => copyAndDescribe(guestId, client, userId)
          : undefined,
      ),
  )
  const asGuest = useAuthAction(async () => {
    await actions.continueAsGuest()
    await navigate(readReturnPath(location.state), { replace: true })
  })

  // Signing in before this is known could leave entries behind unnoticed.
  const isChecking = guestId !== undefined && guestEntries.isPending

  return (
    <>
      <PageHeader title="Sign in" />
      {guestId && guestEntries.isError && (
        <Notice tone="error">
          <p>Your guest entries could not be checked.</p>
          <button
            type="button"
            className={`${buttonStyles()} mt-2`}
            onClick={() => void guestEntries.refetch()}
          >
            Try again
          </button>
        </Notice>
      )}
      {isChecking && <p role="status">Checking your guest entries…</p>}
      {count > 0 && (
        <div className="rounded-lg border border-accent bg-accent-soft p-4 text-sm">
          <label className="flex min-h-11 items-center gap-3 font-medium">
            <input
              type="checkbox"
              checked={shouldCopy}
              onChange={(event) => setShouldCopy(event.target.checked)}
              className="size-5 accent-accent"
            />
            Copy my guest entries ({count}) to this account
          </label>
          <p className="mt-1">
            {shouldCopy
              ? 'If your account already has an entry for a day, it is kept.'
              : 'Your guest entries will be left behind and you will not be able to open them again.'}
          </p>
        </div>
      )}
      {!isChecking && !(guestId && guestEntries.isError) && (
        <AuthForm
          kinds={['email', 'password']}
          submitLabel="Sign in"
          isPending={signIn.isPending}
          error={signIn.error}
          attempt={signIn.submittedAt}
          onSubmit={({ email, password }) => signIn.mutate({ email, password })}
        />
      )}
      <ul className="flex flex-col gap-2 text-sm">
        <li>
          <Link
            to="/forgot-password"
            className="font-medium text-accent underline"
          >
            Forgot password?
          </Link>
        </li>
        <li>
          <Link to="/sign-up" className="font-medium text-accent underline">
            Create an account
          </Link>
        </li>
      </ul>
      {state.status === 'signedOut' && (
        <>
          {asGuest.isError && (
            <Notice tone="error">
              A guest journal could not be opened. Check your connection.
            </Notice>
          )}
          <button
            type="button"
            className={`${buttonStyles()} self-start`}
            aria-disabled={asGuest.isPending}
            onClick={() => {
              if (!asGuest.isPending) asGuest.mutate(undefined)
            }}
          >
            Continue as guest
          </button>
        </>
      )}
    </>
  )
}
