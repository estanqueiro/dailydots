import { QueryClient } from '@tanstack/react-query'

export function createQueryClient(): QueryClient {
  // Data is local, so it must work offline and retrying cannot help.
  // Revisit both settings when moving to a remote backend.
  const options = { retry: false, networkMode: 'always' } as const
  return new QueryClient({
    defaultOptions: { queries: options, mutations: options },
  })
}
