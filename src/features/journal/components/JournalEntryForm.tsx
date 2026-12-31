import { clsx } from 'clsx'
import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Notice } from '../../../components/ui/Notice'
import { MoodPicker } from '../../mood/components/MoodPicker'
import type { Mood } from '../../mood/types'
import type { SaveFailure } from '../services/errors'
import type { JournalDraft, JournalEntry } from '../types'
import { SaveConflictNotice } from './SaveConflictNotice'

const segmenter = new Intl.Segmenter()

const failureMessages: Record<SaveFailure, string> = {
  offline:
    'Your entry was not saved. Check your connection and try again; your writing is still here.',
  conflict:
    'Your entry was not saved because this day changed elsewhere. Check the entry and try again.',
  failed: 'Your entry was not saved. Your writing is still here; try again.',
}

export interface SaveConflict {
  /** The version now saved, or undefined if it was deleted. */
  saved: JournalEntry | undefined
  onKeepDraft: () => void
  onDiscardDraft: () => void
}

interface JournalEntryFormProps {
  values: JournalDraft
  rows?: number
  submitLabel: string
  isSaving: boolean
  saveFailure?: SaveFailure
  /** Present while the writing is based on an outdated version. */
  conflict?: SaveConflict
  /** Changes on every save, so that a repeated failure is announced again. */
  saveAttempt: number
  onChange: (values: JournalDraft) => void
  onSubmit: (entry: { mood: Mood; text: string }) => void
}

export function JournalEntryForm({
  values,
  rows = 12,
  submitLabel,
  isSaving,
  saveFailure,
  conflict,
  saveAttempt,
  onChange,
  onSubmit,
}: JournalEntryFormProps) {
  const textId = useId()
  const errorId = useId()
  const countId = useId()
  const moodRef = useRef<HTMLInputElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const textFieldRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const conflictRef = useRef<HTMLElement>(null)
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [isConfirmingDiscard, setConfirmingDiscard] = useState(false)
  const [discardCount, setDiscardCount] = useState(0)

  // The button that had focus is gone, and so is the dialog by now.
  useEffect(() => {
    if (discardCount > 0) textRef.current?.focus()
  }, [discardCount])

  const isTextMissing = values.text.trim() === ''
  const moodError =
    wasSubmitted && values.mood === null ? 'Choose a mood.' : undefined
  const textError =
    wasSubmitted && isTextMissing ? 'Write something before saving.' : undefined
  const characterCount = Array.from(segmenter.segment(values.text)).length

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (isSaving) return
    setWasSubmitted(true)
    if (values.mood === null) {
      moodRef.current?.focus()
    } else if (isTextMissing) {
      // Focus alone can leave the label and error above the viewport.
      textRef.current?.focus({ preventScroll: true })
      textFieldRef.current?.scrollIntoView({ block: 'start' })
    } else if (conflict) {
      // The writer must choose between the two versions first.
      conflictRef.current?.focus()
    } else {
      setWasSubmitted(false)
      onSubmit({ mood: values.mood, text: values.text })
    }
  }

  return (
    // Controls are locked rather than disabled while saving, to keep focus.
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-col gap-5"
    >
      <p className="text-sm text-muted">Mood and journal text are required.</p>
      <MoodPicker
        value={values.mood}
        error={moodError}
        isReadOnly={isSaving}
        firstOptionRef={moodRef}
        onChange={(mood) => onChange({ ...values, mood })}
      />
      <div ref={textFieldRef}>
        <label htmlFor={textId} className="text-sm font-medium">
          Journal text
        </label>
        {textError && (
          <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
            {textError}
          </p>
        )}
        <textarea
          ref={textRef}
          id={textId}
          rows={rows}
          required
          readOnly={isSaving}
          value={values.text}
          aria-invalid={textError !== undefined}
          aria-describedby={clsx(textError && errorId, countId)}
          onChange={(event) =>
            onChange({ ...values, text: event.target.value })
          }
          className="mt-2 block w-full resize-y rounded-md border border-control bg-surface p-4 leading-7"
        />
        <p id={countId} className="mt-2 text-right text-sm text-muted">
          {characterCount} {characterCount === 1 ? 'character' : 'characters'}
        </p>
      </div>
      {conflict ? (
        <SaveConflictNotice
          ref={conflictRef}
          saved={conflict.saved}
          onKeepDraft={() => {
            conflict.onKeepDraft()
            submitRef.current?.focus()
          }}
          onDiscardDraft={() => setConfirmingDiscard(true)}
        />
      ) : (
        saveFailure && (
          <Notice key={saveAttempt} tone="error">
            {failureMessages[saveFailure]}
          </Notice>
        )
      )}
      {conflict && isConfirmingDiscard && (
        <ConfirmDialog
          title="Discard your writing?"
          description="What you wrote here has not been saved and cannot be recovered."
          cancelLabel="Keep writing"
          confirmLabel="Discard changes"
          onCancel={() => setConfirmingDiscard(false)}
          onConfirm={() => {
            setConfirmingDiscard(false)
            setDiscardCount((count) => count + 1)
            conflict.onDiscardDraft()
          }}
        />
      )}
      <p role="status" className="sr-only">
        {isSaving ? 'Saving entry' : ''}
      </p>
      <button
        ref={submitRef}
        type="submit"
        aria-disabled={isSaving}
        className={`${buttonStyles('primary')} self-start`}
      >
        {isSaving ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
