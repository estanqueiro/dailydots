export interface AuthUser {
  readonly id: string
  readonly email: string | null
  readonly isAnonymous: boolean
  readonly name?: string
  readonly registeredAt?: string
  readonly lastSignedInAt?: string
  /** An address that is still waiting to be confirmed. */
  readonly pendingEmail?: string
}

export type Interruption = 'ended' | 'switched'

export type AuthState =
  | { status: 'loading' }
  | { status: 'error'; error: Error; retry: () => void }
  | { status: 'signedOut' }
  | { status: 'guest'; userId: string; pendingEmail?: string }
  | {
      status: 'account'
      userId: string
      email: string
      name: string
      registeredAt: string | undefined
      lastSignedInAt: string | undefined
    }
  // The session ended or changed under an open page; drafts stay on screen.
  | { status: 'interrupted'; userId: string; reason: Interruption }
