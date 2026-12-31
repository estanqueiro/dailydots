import { createContext, useContext } from 'react'

export const UserIdContext = createContext<string | null>(null)

export function useUserId(): string {
  const userId = useContext(UserIdContext)
  if (userId === null) throw new Error('useUserId needs a SessionGate')
  return userId
}
