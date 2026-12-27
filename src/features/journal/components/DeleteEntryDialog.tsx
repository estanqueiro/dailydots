import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { formatEntryDate, type EntryDate } from '../../../utils/date'
import { useDeleteEntry } from '../hooks/useJournalEntries'

interface DeleteEntryDialogProps {
  date: EntryDate
  onClose: () => void
  onDeleted: () => void
}

export function DeleteEntryDialog({
  date,
  onClose,
  onDeleted,
}: DeleteEntryDialogProps) {
  const deletion = useDeleteEntry()

  return (
    <ConfirmDialog
      title="Delete this entry?"
      description={`The entry for ${formatEntryDate(date)} will be permanently removed.`}
      confirmLabel="Delete entry"
      isPending={deletion.isPending}
      error={
        deletion.isError ? 'The entry was not deleted. Try again.' : undefined
      }
      onCancel={onClose}
      onConfirm={() => deletion.mutate(date, { onSuccess: onDeleted })}
    />
  )
}
