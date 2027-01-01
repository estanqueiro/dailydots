import { Notice } from '../../../components/ui/Notice'
import { useAuth } from '../hooks/useAuth'
import { useAuthAction } from '../hooks/useAuthAction'
import { describeAuthError } from '../services/authErrors'

/** The account holder's email and a way out. Guests have neither. */
export function SignedInUser() {
  const { state, actions } = useAuth()
  const signOut = useAuthAction(() => actions.signOut())

  if (state.status !== 'account') return null

  return (
    <div className="flex flex-col items-end gap-2 text-sm">
      <div className="flex flex-wrap items-center justify-end gap-x-3">
        <p className="min-w-0 break-all text-muted">{state.email}</p>
        <button
          type="button"
          className="min-h-11 font-medium text-accent underline aria-disabled:opacity-60"
          aria-disabled={signOut.isPending}
          onClick={() => {
            if (!signOut.isPending) signOut.mutate(undefined)
          }}
        >
          Sign out
        </button>
      </div>
      {signOut.isError && (
        <Notice tone="error">{describeAuthError(signOut.error)}</Notice>
      )}
    </div>
  )
}
