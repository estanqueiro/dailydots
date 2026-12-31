import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { useUserId } from '../../auth/hooks/useUserId'
import type { ImportResult } from '../services/importLocalEntries'
import { localEntryImport } from '../services/journalService'
import { entriesKey } from './useJournalEntries'

interface LocalImport {
  pending: UseQueryResult<number>
  run: UseMutationResult<ImportResult, Error, void>
  dismiss: () => void
}

export function useLocalImport(): LocalImport {
  const userId = useUserId()
  const queryClient = useQueryClient()
  const pendingKey = ['journal', 'import', userId]

  const pending = useQuery({
    queryKey: pendingKey,
    queryFn: () => localEntryImport.pendingCount(userId),
  })
  const run = useMutation({
    mutationFn: () => localEntryImport.run(userId),
    onSuccess: (result) => {
      if (result.failed === 0) queryClient.setQueryData(pendingKey, 0)
    },
    // Some batches may have been imported even if a later one failed.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: entriesKey(userId) })
    },
  })

  return {
    pending,
    run,
    dismiss: () => {
      localEntryImport.dismiss(userId)
      queryClient.setQueryData(pendingKey, 0)
    },
  }
}
