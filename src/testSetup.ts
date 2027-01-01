import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// The app runs against the browser-storage service and a fixed guest, so that
// tests never reach Supabase. These are plain functions because `restoreMocks`
// would reset mock implementations between tests.
vi.mock('./features/auth/services/authService', () => {
  const guest = { id: 'test-user', email: null, isAnonymous: true }
  return {
    authService: {
      start: () => Promise.resolve(guest),
      getKnownUser: () => guest,
      subscribe: () => () => {},
    },
  }
})
vi.mock('./features/journal/services/journalService', async () => {
  const { createLocalStorageJournalService } =
    await import('./features/journal/services/localStorageJournalService')
  return {
    journalService: createLocalStorageJournalService(),
    localEntryImport: {
      pendingCount: () => Promise.resolve(0),
      run: () => Promise.resolve({ imported: 0, skipped: 0, failed: 0 }),
      dismiss: () => {},
    },
  }
})

// jsdom implements neither modal dialogs nor scrolling.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true
  // Browsers move focus into the dialog, which blurs the control behind it.
  this.querySelector('button')?.focus()
}
HTMLDialogElement.prototype.close = function close() {
  this.open = false
}
Element.prototype.scrollIntoView = () => {}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})
