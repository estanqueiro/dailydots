import { QueryClient } from '@tanstack/react-query'
import { NetworkError } from '../errors'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Attempt requests even if the browser reports being offline, so that
        // a failure is shown instead of the query silently pausing.
        networkMode: 'always',
        refetchOnReconnect: true,
        retry: (failureCount, error) =>
          error instanceof NetworkError && failureCount < 2,
      },
      // A failed save or delete is retried by the person, not automatically.
      mutations: { networkMode: 'always', retry: false },
    },
  })
}
