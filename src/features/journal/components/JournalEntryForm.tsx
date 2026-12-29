import { useId, useRef, useState, type FormEvent } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { MoodPicker } from '../../mood/components/MoodPicker'
import type { Mood } from '../../mood/types'
import type { JournalDraft } from '../types'

interface JournalEntryFormProps {
  values: JournalDraft
  rows?: number
  submitLabel: string
  isSaving: boolean
  hasSaveFailed: boolean
  onChange: (values: JournalDraft) => void
  onSubmit: (entry: { mood: Mood; text: string }) => void
}

export function JournalEntryForm({
  values,
  rows = 12,
  submitLabel,
  isSaving,
  hasSaveFailed,
  onChange,
  onSubmit,
}: JournalEntryFormProps) {
  const textId = useId()
  const errorId = useId()
  const moodRef = useRef<HTMLInputElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const [wasSubmitted, setWasSubmitted] = useState(false)

  const isTextMissing = values.text.trim() === ''
  const moodError =
    wasSubmitted && values.mood === null ? 'Choose a mood.' : undefined
  const textError =
    wasSubmitted && isTextMissing ? 'Write something before saving.' : undefined
  const characterCount = Array.from(values.text).length

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    if (isSaving) return
    setWasSubmitted(true)
    if (values.mood === null) {
      moodRef.current?.focus()
    } else if (isTextMissing) {
      textRef.current?.focus()
    } else {
      setWasSubmitted(false)
      onSubmit({ mood: values.mood, text: values.text })
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className="flex min-w-0 flex-col gap-5">
        <MoodPicker
          value={values.mood}
          error={moodError}
          firstOptionRef={moodRef}
          onChange={(mood) => onChange({ ...values, mood })}
        />
        <div>
          <label htmlFor={textId} className="text-sm font-medium">
            Journal text
          </label>
          <textarea
            ref={textRef}
            id={textId}
            rows={rows}
            required
            value={values.text}
            aria-invalid={textError !== undefined}
            aria-describedby={textError ? errorId : undefined}
            onChange={(event) =>
              onChange({ ...values, text: event.target.value })
            }
            className="mt-2 block w-full resize-y rounded-md border border-control bg-surface p-4 leading-7"
          />
          <p className="mt-2 text-right text-sm text-muted">
            {characterCount} {characterCount === 1 ? 'character' : 'characters'}
          </p>
          {textError && (
            <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
              {textError}
            </p>
          )}
        </div>
        {hasSaveFailed && (
          <Notice tone="error">
            Your entry was not saved. Your writing is still here; try again.
          </Notice>
        )}
        <button
          type="submit"
          className={`${buttonStyles('primary')} self-start`}
        >
          {isSaving ? 'Saving…' : submitLabel}
        </button>
      </fieldset>
    </form>
  )
}
