import { getSupabase, type DailydotsClient } from '../../../lib/supabase/client'

/** Resolves to the id of the signed-in user. */
export type EnsureSession = () => Promise<string>

export function createSessionService(
  getClient: () => DailydotsClient = getSupabase,
) {
  let userId: string | undefined
  let pending: Promise<string> | undefined

  // A failure to read the stored session must not fall through to a new
  // sign-in: that would create a new user and hide the existing entries.
  async function readStoredUserId(): Promise<string | undefined> {
    const { data, error } = await getClient().auth.getSession()
    if (error) throw new Error('The session could not be restored')
    return data.session?.user.id
  }

  async function signInIfNeeded(): Promise<string> {
    const stored = await readStoredUserId()
    if (stored) return stored

    const { data, error } = await getClient().auth.signInAnonymously()
    if (error || !data.user) {
      throw new Error(`Sign-in failed (${error?.code ?? 'no user'})`)
    }
    return data.user.id
  }

  // Tabs opened together on a first visit must not each create a user.
  function startSession(): Promise<string> {
    return navigator.locks
      ? navigator.locks.request('dailydots-sign-in', signInIfNeeded)
      : signInIfNeeded()
  }

  return {
    ensureSession(): Promise<string> {
      pending ??= startSession().then(
        (id) => (userId = id),
        (error: unknown) => {
          pending = undefined
          throw error
        },
      )
      return pending
    },

    /** The user id, if a session has already been established. */
    getKnownUserId(): string | undefined {
      return userId
    },

    subscribeToSignOut(onSignOut: () => void): () => void {
      const { data } = getClient().auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') onSignOut()
      })
      return () => data.subscription.unsubscribe()
    },
  }
}

export const { ensureSession, getKnownUserId, subscribeToSignOut } =
  createSessionService()
