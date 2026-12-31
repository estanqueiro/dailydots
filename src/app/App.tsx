import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { JournalFiltersProvider } from '../features/journal/components/JournalFiltersProvider'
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
      <JournalFiltersProvider>
        <RouterProvider router={router} />
      </JournalFiltersProvider>
    </QueryClientProvider>
  )
}

function JournalSync() {
  useExternalJournalChanges()
  return null
}
