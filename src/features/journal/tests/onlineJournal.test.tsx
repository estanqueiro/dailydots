import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../../../app/App'
import { routes } from '../../../app/routes/routes'
import { NetworkError } from '../../../lib/errors'
import { toEntryDate } from '../../../utils/date'
import { authService } from '../../auth/services/authService'
import { journalService, localEntryImport } from '../services/journalService'
import { STORAGE_KEY } from '../services/localStorageJournalService'

const today = toEntryDate(new Date())

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<App router={router} />)
  return userEvent.setup()
}

const textBox = () => screen.findByRole('textbox', { name: 'Journal text' })
const storedTexts = async () =>
  (await journalService.list('test-user')).map((entry) => entry.text)

/** Writes today's entry as another tab would, then notifies this one. */
function saveElsewhere(text: string): void {
  const updatedAt = '2020-01-01T00:00:00.000Z'
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([
      { date: today, mood: 'sad', text, createdAt: updatedAt, updatedAt },
    ]),
  )
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
  })
}

async function write(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(await textBox(), text)
  await user.click(screen.getByRole('radio', { name: 'Excited' }))
}

describe('saving over an entry changed elsewhere', () => {
  it('replaces it only after the writer chooses to', async () => {
    const user = renderAt('/new')
    await write(user, 'Mine')
    saveElsewhere('Theirs')

    expect(await screen.findByRole('alert')).toHaveTextContent('not been saved')
    expect(screen.getByText('Theirs')).toBeInTheDocument()
    expect(await textBox()).toHaveValue('Mine')

    await user.click(screen.getByRole('button', { name: 'Update entry' }))
    expect(await storedTexts()).toEqual(['Theirs'])

    await user.click(screen.getByRole('button', { name: 'Keep my writing' }))
    const save = screen.getByRole('button', { name: 'Update entry' })
    expect(save).toHaveFocus()
    await user.click(save)

    expect(await screen.findByText('Entry saved.')).toBeInTheDocument()
    expect(await storedTexts()).toEqual(['Mine'])
  })

  it('discards the writing only after confirmation', async () => {
    const user = renderAt('/new')
    await write(user, 'Mine')
    saveElsewhere('Theirs')

    await user.click(
      await screen.findByRole('button', { name: 'Use saved version' }),
    )
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Discard changes',
      }),
    )

    expect(await textBox()).toHaveValue('Theirs')
    expect(await textBox()).toHaveFocus()
  })

  it('reports a conflict found while saving from Home', async () => {
    const user = renderAt('/')
    await write(user, 'Mine')
    // No storage event, so the conflict is first noticed by the save itself.
    await journalService.save('test-user', {
      date: today,
      mood: 'sad',
      text: 'Theirs',
      expectedUpdatedAt: null,
    })

    await user.click(screen.getByRole('button', { name: 'Save entry' }))

    expect(
      await screen.findByRole('button', { name: 'Keep my writing' }),
    ).toBeInTheDocument()
    expect(await textBox()).toHaveValue('Mine')
    expect(await storedTexts()).toEqual(['Theirs'])
  })
})

describe('online journal states', () => {
  it('says to check the connection when a save cannot be sent', async () => {
    vi.spyOn(journalService, 'save').mockRejectedValue(new NetworkError())
    const user = renderAt('/new')
    await write(user, 'Mine')

    await user.click(screen.getByRole('button', { name: 'Save entry' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Check your connection',
    )
    expect(await textBox()).toHaveValue('Mine')
  })

  it('offers to try again when the journal cannot be opened', async () => {
    vi.spyOn(authService, 'getKnownUser').mockReturnValue(undefined)
    vi.spyOn(authService, 'start')
      .mockRejectedValueOnce(new Error('Sign-in failed'))
      .mockResolvedValue({ id: 'test-user', email: null, isAnonymous: true })
    const user = renderAt('/new')

    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await textBox()).toBeInTheDocument()
  })

  it('imports browser entries when asked', async () => {
    vi.spyOn(localEntryImport, 'pendingCount').mockResolvedValue(2)
    vi.spyOn(localEntryImport, 'run').mockResolvedValue({
      imported: 2,
      skipped: 0,
      failed: 0,
    })
    const user = renderAt('/')

    await user.click(
      await screen.findByRole('button', { name: 'Import entries' }),
    )

    expect(await screen.findByText(/Imported 2 entries/)).toHaveFocus()
  })
})
