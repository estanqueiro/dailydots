import { useId, type Ref } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { MoodLabel } from '../../mood/components/MoodLabel'
import type { JournalEntry } from '../types'

interface SaveConflictNoticeProps {
  ref: Ref<HTMLElement>
  /** The version now saved, or undefined if it was deleted. */
  saved: JournalEntry | undefined
  onKeepDraft: () => void
  onDiscardDraft: () => void
}

export function SaveConflictNotice({
  ref,
  saved,
  onKeepDraft,
  onDiscardDraft,
}: SaveConflictNoticeProps) {
  const titleId = useId()

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      className="rounded-md border border-danger bg-surface p-4 text-sm"
    >
      <div role="alert">
        <p id={titleId} className="font-semibold text-danger">
          {saved
            ? "This day's entry was changed elsewhere."
            : "This day's entry was deleted elsewhere."}
        </p>
        <p className="mt-1">
          Your writing is still here and has not been saved.
        </p>
      </div>
      {saved && (
        <div className="mt-3 border-l-4 border-line pl-3">
          <p className="font-medium">Saved version</p>
          <p className="text-muted">
            <MoodLabel mood={saved.mood} />
          </p>
          <p className="mt-1 break-words whitespace-pre-wrap">{saved.text}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={buttonStyles()} onClick={onKeepDraft}>
          Keep my writing
        </button>
        <button
          type="button"
          className={buttonStyles('danger')}
          onClick={onDiscardDraft}
        >
          {saved ? 'Use saved version' : 'Discard my writing'}
        </button>
      </div>
    </section>
  )
}
