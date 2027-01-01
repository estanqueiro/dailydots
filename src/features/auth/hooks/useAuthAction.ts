import { useMutation, type UseMutationResult } from '@tanstack/react-query'

/** A mutation that does not keep what was submitted, such as a password. */
export function useAuthAction<T>(
  action: (input: T) => Promise<void>,
): UseMutationResult<void, Error, T> {
  return useMutation({ mutationFn: action, gcTime: 0 })
}
