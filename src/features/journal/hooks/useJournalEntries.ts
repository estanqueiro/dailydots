import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { useEffect } from 'react'
import type { EntryDate } from '../../../utils/date'
import { journalService } from '../services/journalService'
import type { JournalEntry, JournalEntryInput } from '../types'

const entriesKey = ['journal', 'entries'] as const

export function useJournalEntries(): UseQueryResult<JournalEntry[]> {
  return useQuery({
    queryKey: entriesKey,
    queryFn: () => journalService.list(),
  })
}

export function useSaveEntry(): UseMutationResult<
  JournalEntry,
  Error,
  JournalEntryInput
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: JournalEntryInput) => journalService.save(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: entriesKey }),
  })
}

export function useDeleteEntry(): UseMutationResult<void, Error, EntryDate> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (date: EntryDate) => journalService.remove(date),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: entriesKey }),
  })
}

export function useExternalJournalChanges(): void {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      journalService.subscribe(() => {
        void queryClient.invalidateQueries({ queryKey: entriesKey })
      }),
    [queryClient],
  )
}
