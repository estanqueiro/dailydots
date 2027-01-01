import type { User } from '@supabase/supabase-js'
import {
  createTemporarySupabase,
  getSupabase,
  type DailydotsClient,
} from '../../../lib/supabase/client'
import type { AuthUser } from '../types'
import { AuthFailure, toAuthFailure } from './authErrors'

// Not sensitive: it only stops an account holder being given a new guest
// journal, which would look as though their entries had disappeared.
export const HAS_ACCOUNT_KEY = 'dailydots.auth.hasAccount'

/** Runs while signed in to the destination account, before switching to it. */
export type CarryOver = (
  client: DailydotsClient,
  userId: string,
) => Promise<void>

export type EmailFlow = 'signup' | 'upgrade' | 'recovery'

function toUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email || null,
    isAnonymous: user.is_anonymous ?? false,
    pendingEmail: user.new_email,
    name:
      typeof user.user_metadata?.name === 'string'
        ? user.user_metadata.name
        : '',
    registeredAt: user.created_at,
    lastSignedInAt: user.last_sign_in_at,
  }
}

const callbackUrl = (flow: EmailFlow) =>
  `${window.location.origin}/auth/callback?flow=${flow}`

export function createAuthService(
  getClient: () => DailydotsClient = getSupabase,
  createTemporary: () => DailydotsClient = createTemporarySupabase,
  getStorage: () => Storage = () => window.localStorage,
) {
  // undefined until the first answer; null when signed out.
  let known: AuthUser | null | undefined
  let pending: Promise<AuthUser | null> | undefined

  function remember(user: User | null | undefined): AuthUser | null {
    known = user ? toUser(user) : null
    if (known && !known.isAnonymous) {
      getStorage().setItem(HAS_ACCOUNT_KEY, 'true')
    }
    return known
  }

  // A failure to read the stored session must not fall through to a new
  // sign-in: that would create a new user and hide the existing entries.
  async function restoreOrSignInAsGuest(): Promise<AuthUser | null> {
    const stored = await getClient().auth.getSession()
    if (stored.error) throw new Error('The session could not be restored')
    if (stored.data.session) return remember(stored.data.session.user)
    if (getStorage().getItem(HAS_ACCOUNT_KEY) !== null) return remember(null)

    const { data, error } = await getClient().auth.signInAnonymously()
    if (error || !data.user) {
      throw new Error(`Sign-in failed (${error?.code ?? 'no user'})`)
    }
    return remember(data.user)
  }

  // Tabs opened together on a first visit must not each create a user.
  function restore(): Promise<AuthUser | null> {
    return navigator.locks
      ? navigator.locks.request('dailydots-sign-in', restoreOrSignInAsGuest)
      : restoreOrSignInAsGuest()
  }

  async function refresh(): Promise<AuthUser | null> {
    const stored = await getClient().auth.getSession()
    if (!stored.data.session) return remember(null)
    // `is_anonymous` is a token claim, so it is stale until a refresh.
    const { data, error } = await getClient().auth.refreshSession()
    if (error) throw toAuthFailure(error)
    return remember(data.user)
  }

  return {
    start(): Promise<AuthUser | null> {
      pending ??= restore().catch((error: unknown) => {
        pending = undefined
        throw error
      })
      return pending
    },

    getKnownUser(): AuthUser | null | undefined {
      return known
    },

    subscribe(onChange: (user: AuthUser | null) => void): () => void {
      // Must stay synchronous: calling Supabase from here can deadlock.
      const { data } = getClient().auth.onAuthStateChange((event, session) => {
        if (event !== 'INITIAL_SESSION') onChange(remember(session?.user))
      })
      return () => data.subscription.unsubscribe()
    },

    refresh,

    continueAsGuest(): Promise<AuthUser | null> {
      getStorage().removeItem(HAS_ACCOUNT_KEY)
      return restore()
    },

    /** For a signed-out visitor. A guest must use `upgrade` instead. */
    async signUp(email: string, password: string): Promise<AuthUser | null> {
      const { data, error } = await getClient().auth.signUp({
        email,
        password,
        options: { emailRedirectTo: callbackUrl('signup') },
      })
      if (error) throw toAuthFailure(error)
      return data.session ? remember(data.session.user) : remember(null)
    },

    /** Adds an email to the guest, who keeps the same id and entries. */
    async upgrade(email: string): Promise<AuthUser | null> {
      const { data, error } = await getClient().auth.updateUser(
        { email },
        { emailRedirectTo: callbackUrl('upgrade') },
      )
      if (error) throw toAuthFailure(error)
      // Without email confirmation the address is already in place.
      return data.user.new_email ? remember(data.user) : refresh()
    },

    async setPassword(password: string): Promise<AuthUser | null> {
      const { data, error } = await getClient().auth.updateUser({ password })
      if (error) throw toAuthFailure(error)
      return remember(data.user)
    },

    async setName(name: string): Promise<AuthUser | null> {
      const { data, error } = await getClient().auth.updateUser({
        data: { name },
      })
      if (error) throw toAuthFailure(error)
      return remember(data.user)
    },

    async signIn(
      email: string,
      password: string,
      carryOver?: CarryOver,
    ): Promise<AuthUser | null> {
      const credentials = { email, password }
      if (!carryOver) {
        const { data, error } =
          await getClient().auth.signInWithPassword(credentials)
        if (error) throw toAuthFailure(error)
        return remember(data.user)
      }

      // The current session must survive until everything has been carried.
      const temporary = createTemporary()
      const signedIn = await temporary.auth.signInWithPassword(credentials)
      if (signedIn.error) throw toAuthFailure(signedIn.error)
      await carryOver(temporary, signedIn.data.user.id)

      const { access_token, refresh_token } = signedIn.data.session
      const { data, error } = await getClient().auth.setSession({
        access_token,
        refresh_token,
      })
      if (error) throw toAuthFailure(error)
      return remember(data.user)
    },

    async requestPasswordReset(email: string): Promise<void> {
      const { error } = await getClient().auth.resetPasswordForEmail(email, {
        redirectTo: callbackUrl('recovery'),
      })
      if (error) throw toAuthFailure(error)
    },

    /** Signs out this browser only; other devices stay signed in. */
    async signOut(): Promise<null> {
      const { error } = await getClient().auth.signOut({ scope: 'local' })
      if (error) {
        // The session is usually gone even if the server was not told.
        const { data } = await getClient().auth.getSession()
        if (data.session) throw toAuthFailure(error)
      }
      remember(null)
      return null
    },

    async deleteAccount(password: string): Promise<null> {
      const { error } = await getClient().functions.invoke('delete-account', {
        body: { password },
      })
      if (error) {
        const context: unknown = error.context
        const status = context instanceof Response ? context.status : undefined
        throw new AuthFailure(status === 403 ? 'invalid_password' : 'unknown')
      }
      // The user no longer exists, so only the local session is left to drop.
      await getClient().auth.signOut({ scope: 'local' })
      remember(null)
      return null
    },
  }
}

export const authService = createAuthService()
