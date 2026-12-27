import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { useExternalJournalChanges } from '../features/journal/hooks/useJournalEntries'
import { createQueryClient } from '../lib/query/queryClient'

interface AppProps {
  router: ReturnType<typeof createBrowserRouter>
}

export function App({ router }: AppProps) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <JournalSync />
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

function JournalSync() {
  useExternalJournalChanges()
  return null
}
