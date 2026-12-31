import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { useEffect } from 'react'
import type { EntryDate } from '../../../utils/date'
import { useUserId } from '../../auth/hooks/useUserId'
import { JournalConflictError } from '../services/errors'
import { journalService } from '../services/journalService'
import type { JournalEntry, JournalEntryInput } from '../types'

const allEntriesKey = ['journal', 'entries'] as const

export const entriesKey = (userId: string) => [...allEntriesKey, userId]

export function useJournalEntries(): UseQueryResult<JournalEntry[]> {
  const userId = useUserId()
  return useQuery({
    queryKey: entriesKey(userId),
    queryFn: () => journalService.list(),
  })
}

export function useSaveEntry(): UseMutationResult<
  JournalEntry,
  Error,
  JournalEntryInput
> {
  const queryClient = useQueryClient()
  const queryKey = entriesKey(useUserId())
  return useMutation({
    mutationFn: (input: JournalEntryInput) => journalService.save(input),
    onSuccess: (saved) => {
      // Shown from the response, so a failing refetch cannot hide a save.
      queryClient.setQueryData<JournalEntry[]>(queryKey, (entries) =>
        entries
          ?.filter((entry) => entry.date !== saved.date)
          .concat(saved)
          .sort((a, b) => b.date.localeCompare(a.date)),
      )
      void queryClient.invalidateQueries({ queryKey })
    },
    // The other version must be loaded before the writer can compare them.
    onError: async (error) => {
      if (error instanceof JournalConflictError) {
        await queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}

export function useDeleteEntry(): UseMutationResult<void, Error, EntryDate> {
  const queryClient = useQueryClient()
  const queryKey = entriesKey(useUserId())
  return useMutation({
    mutationFn: (date: EntryDate) => journalService.remove(date),
    onSuccess: (_, date) => {
      queryClient.setQueryData<JournalEntry[]>(queryKey, (entries) =>
        entries?.filter((entry) => entry.date !== date),
      )
      void queryClient.invalidateQueries({ queryKey })
    },
  })
}

export function useExternalJournalChanges(): void {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      journalService.subscribe(() => {
        void queryClient.invalidateQueries({ queryKey: allEntriesKey })
      }),
    [queryClient],
  )
}
