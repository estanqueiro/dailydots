import { useAuth } from './useAuth'

export function useUserId(): string {
  const { state } = useAuth()
  if (!('userId' in state)) {
    throw new Error('useUserId needs a guest or signed-in user')
  }
  return state.userId
}

/** True once the session under an open page has ended or changed. */
export function useIsInterrupted(): boolean {
  return useAuth().state.status === 'interrupted'
}
