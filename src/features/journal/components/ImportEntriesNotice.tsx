import { useId } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { useLocalImport } from '../hooks/useLocalImport'
import type { ImportResult } from '../services/importLocalEntries'

const entryCount = (count: number) =>
  `${count} ${count === 1 ? 'entry' : 'entries'}`

function summarize({ imported, skipped, failed }: ImportResult): string {
  return [
    `Imported ${entryCount(imported)}.`,
    skipped > 0 &&
      `${entryCount(skipped)} left out because that day already has one.`,
    failed > 0 &&
      `${entryCount(failed)} could not be imported and will be offered again.`,
    'The copy in this browser was kept.',
  ]
    .filter(Boolean)
    .join(' ')
}

/** Offers to copy entries written before the journal moved online. */
export function ImportEntriesNotice() {
  const titleId = useId()
  const { pending, run, dismiss } = useLocalImport()

  if (run.data) {
    return (
      <Notice tone={run.data.failed > 0 ? 'error' : 'success'} takeFocus>
        {summarize(run.data)}
      </Notice>
    )
  }

  if (pending.isError) {
    return (
      <Notice tone="error">
        Entries saved in this browser could not be read, so they cannot be
        imported. Nothing has been changed.
      </Notice>
    )
  }

  if (!pending.data) return null

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-lg border border-accent bg-accent-soft p-5"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        Bring your entries online
      </h2>
      <p className="mt-1 text-sm">
        {entryCount(pending.data)} saved only in this browser. Importing keeps
        the copy here.
      </p>
      {run.isError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          The import did not finish. Check your connection and try again.
        </p>
      )}
      <p role="status" className="sr-only">
        {run.isPending ? 'Importing entries' : ''}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonStyles('primary')}
          aria-disabled={run.isPending}
          onClick={() => {
            if (!run.isPending) run.mutate()
          }}
        >
          {run.isPending ? 'Importing…' : 'Import entries'}
        </button>
        <button
          type="button"
          className={buttonStyles()}
          aria-disabled={run.isPending}
          onClick={() => {
            if (run.isPending) return
            dismiss()
            // This section is about to disappear along with the button.
            document.getElementById('main')?.focus()
          }}
        >
          Don't import
        </button>
      </div>
    </section>
  )
}
