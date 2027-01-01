import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type AuthActions } from '../hooks/useAuth'
import { authService } from '../services/authService'
import type { AuthState, AuthUser, Interruption } from '../types'

interface Session {
  /** undefined while the first answer is pending; null when signed out. */
  user: AuthUser | null | undefined
  interrupted: Interruption | null
  error: Error | null
}

const settled = (user: AuthUser | null): Session => ({
  user,
  interrupted: null,
  error: null,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session>(() => ({
    user: authService.getKnownUser(),
    interrupted: null,
    error: null,
  }))
  const [attempt, setAttempt] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  // Auth events raised by our own actions are not interruptions.
  const ownActions = useRef(0)

  useEffect(() => {
    if (authService.getKnownUser() !== undefined) return
    let isActive = true
    authService.start().then(
      (user) => {
        if (isActive) setSession(settled(user))
      },
      (error: unknown) => {
        if (!isActive) return
        setSession({
          user: undefined,
          interrupted: null,
          error: error instanceof Error ? error : new Error('Sign-in failed'),
        })
      },
    )
    return () => {
      isActive = false
    }
  }, [attempt])

  useEffect(
    () =>
      authService.subscribe((next) => {
        if (ownActions.current > 0) return
        setSession((current) => {
          if (current.user === undefined) return current
          if (current.user === null || current.user.id === next?.id) {
            return settled(next)
          }
          return { ...current, interrupted: next ? 'switched' : 'ended' }
        })
      }),
    [],
  )

  const userId = session.user?.id
  useEffect(() => {
    // Nobody else's entries stay cached after the user changes.
    queryClient.removeQueries({
      predicate: ({ queryKey }) =>
        queryKey[0] === 'journal' && !queryKey.includes(userId),
    })
  }, [queryClient, userId])

  const actions = useMemo<AuthActions>(() => {
    async function change(
      action: () => Promise<AuthUser | null>,
    ): Promise<AuthUser | null> {
      ownActions.current += 1
      try {
        const user = await action()
        setSession(settled(user))
        return user
      } finally {
        ownActions.current -= 1
      }
    }

    return {
      async continueAsGuest() {
        await change(() => authService.continueAsGuest())
      },
      async signUp(email, password) {
        await change(() => authService.signUp(email, password))
      },
      async upgrade(email) {
        const user = await change(() => authService.upgrade(email))
        if (user && !user.isAnonymous) {
          setNotice('Account created. Set a password on the Profile page.')
        }
      },
      async refresh() {
        await change(() => authService.refresh())
      },
      async setPassword(password) {
        await change(() => authService.setPassword(password))
        setNotice('Password saved.')
      },
      async setName(name) {
        await change(() => authService.setName(name))
      },
      async signIn(email, password, carryOver) {
        let message: string | undefined
        await change(() =>
          authService.signIn(
            email,
            password,
            carryOver &&
              (async (client, id) => {
                message = await carryOver(client, id)
              }),
          ),
        )
        setNotice(message ?? null)
      },
      requestPasswordReset: (email) => authService.requestPasswordReset(email),
      async signOut() {
        await change(() => authService.signOut())
        setNotice(null)
      },
      async deleteAccount(password) {
        await change(() => authService.deleteAccount(password))
        setNotice('Your account and its entries were deleted.')
      },
    }
  }, [])

  const state = useMemo<AuthState>(() => {
    const { user, interrupted, error } = session
    if (error) {
      return {
        status: 'error',
        error,
        retry: () => setAttempt((count) => count + 1),
      }
    }
    if (user === undefined) return { status: 'loading' }
    if (user === null) return { status: 'signedOut' }
    if (interrupted) {
      return { status: 'interrupted', userId: user.id, reason: interrupted }
    }
    return user.isAnonymous
      ? { status: 'guest', userId: user.id, pendingEmail: user.pendingEmail }
      : {
          status: 'account',
          userId: user.id,
          email: user.email ?? '',
          name: user.name ?? '',
          registeredAt: user.registeredAt,
          lastSignedInAt: user.lastSignedInAt,
        }
  }, [session])

  const value = useMemo(
    () => ({
      state,
      actions,
      notice,
      dismissNotice: () => setNotice(null),
    }),
    [state, actions, notice],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
