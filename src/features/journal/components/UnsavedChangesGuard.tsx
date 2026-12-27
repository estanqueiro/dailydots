import { useEffect } from 'react'
import { useBlocker, type Location } from 'react-router'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { readNavigationState } from '../navigationState'

interface UnsavedChangesGuardProps {
  isDirty: boolean
  /** Whether the draft stays on screen at the destination. */
  isSameDraft: (nextLocation: Location) => boolean
  onDiscard: () => void
}

export function UnsavedChangesGuard({
  isDirty,
  isSameDraft,
  onDiscard,
}: UnsavedChangesGuardProps) {
  const blocker = useBlocker(({ nextLocation }) => {
    const { keepsDraft, saved } = readNavigationState(nextLocation.state)
    return isDirty && !keepsDraft && !saved && !isSameDraft(nextLocation)
  })

  useEffect(() => {
    if (!isDirty) return
    function warn(event: BeforeUnloadEvent): void {
      event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  if (blocker.state !== 'blocked') return null

  return (
    <ConfirmDialog
      title="Discard unsaved changes?"
      description="What you wrote on this page has not been saved."
      cancelLabel="Keep writing"
      confirmLabel="Discard changes"
      onCancel={() => blocker.reset()}
      onConfirm={() => {
        onDiscard()
        blocker.proceed()
      }}
    />
  )
}
