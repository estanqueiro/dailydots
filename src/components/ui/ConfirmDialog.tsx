import { useId } from 'react'
import { buttonStyles } from './buttonStyles'

interface ConfirmDialogProps {
  title: string
  description: string
  cancelLabel?: string
  confirmLabel: string
  isPending?: boolean
  error?: string
  onCancel: () => void
  onConfirm: () => void
}

// Closing before removal lets the browser restore focus to the opener.
function openAsModal(dialog: HTMLDialogElement | null) {
  if (!dialog) return
  dialog.showModal()
  return () => dialog.close()
}

export function ConfirmDialog({
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel,
  isPending = false,
  error,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const titleId = useId()
  const descriptionId = useId()

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      // Browsers may force-close on a repeated Escape despite preventDefault.
      onClose={(event) => {
        if (!event.currentTarget.open) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-line bg-surface p-6 text-ink shadow-lg backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      <p id={descriptionId} className="mt-2 text-sm text-muted">
        {description}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className={buttonStyles()}
          disabled={isPending}
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={buttonStyles('danger')}
          disabled={isPending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
