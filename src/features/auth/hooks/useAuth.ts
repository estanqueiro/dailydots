import { createContext, useContext } from 'react'
import type { CarryOver } from '../services/authService'
import type { AuthState } from '../types'

export interface AuthActions {
  continueAsGuest(): Promise<void>
  signUp(email: string, password: string): Promise<void>
  upgrade(email: string): Promise<void>
  refresh(): Promise<void>
  setPassword(password: string): Promise<void>
  setName(name: string): Promise<void>
  /** `carryOver` may return a message to show once signed in. */
  signIn(
    email: string,
    password: string,
    carryOver?: (...args: Parameters<CarryOver>) => Promise<string>,
  ): Promise<void>
  requestPasswordReset(email: string): Promise<void>
  signOut(): Promise<void>
  deleteAccount(password: string): Promise<void>
}

interface AuthContextValue {
  state: AuthState
  actions: AuthActions
  /** Outlives the page that caused it, which a route guard may replace. */
  notice: string | null
  dismissNotice: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (value === null) throw new Error('useAuth needs an AuthProvider')
  return value
}
