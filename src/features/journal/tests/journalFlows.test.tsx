import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../../../app/App'
import { routes } from '../../../app/routes/routes'
import { addDays, formatEntryDate, toEntryDate } from '../../../utils/date'
import { EntryDateField } from '../components/EntryDateField'
import { JournalEntryForm } from '../components/JournalEntryForm'
import { STORAGE_KEY } from '../services/localStorageJournalService'
import type { JournalEntry } from '../types'

const today = toEntryDate(new Date())
const yesterday = addDays(today, -1)
const earlier = addDays(today, -2)

function seed(
  date: string,
  text: string,
  mood: JournalEntry['mood'] = 'happy',
): void {
  const entry: JournalEntry = {
    date,
    mood,
    text,
    createdAt: '2020-01-01T00:00:00.000Z',
    updatedAt: '2020-01-01T00:00:00.000Z',
  }
  const current = storedEntries()
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, entry]))
}

function storedEntries(): JournalEntry[] {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<App router={router} />)
  return userEvent.setup()
}

const textBox = () => screen.findByRole('textbox', { name: 'Journal text' })
const dateInput = () => screen.getByLabelText('Date')
const mainNav = () => within(screen.getByRole('navigation', { name: 'Main' }))

describe('journal flows', () => {
  it('updates the document title for the active page', async () => {
    const user = renderAt('/')
    expect(document.title).toBe('Home - Dailydots')

    await user.click(mainNav().getByRole('link', { name: 'My Journals' }))
    expect(
      await screen.findByRole('heading', { name: 'My Journals' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('My Journals - Dailydots')

    await user.click(mainNav().getByRole('link', { name: 'Add Journal' }))
    await textBox()
    expect(document.title).toBe('Add Journal - Dailydots')
  })

  it('navigates home when the brand link is activated from My Journals', async () => {
    const user = renderAt('/journals')
    const brandLink = screen.getByRole('link', { name: 'Daily Journal' })

    await user.tab()
    await user.tab()
    expect(brandLink).toHaveFocus()

    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: 'Home' }),
    ).toBeInTheDocument()
  })

  it('uses the entry title for viewing and editing entries', async () => {
    seed(today, 'Today entry')
    const user = renderAt(`/journals/${today}`)

    expect(
      await screen.findByRole('heading', {
        name: formatEntryDate(today),
      }),
    ).toBeInTheDocument()
    expect(document.title).toBe(`${formatEntryDate(today)} - Dailydots`)

    await user.click(screen.getByRole('link', { name: 'Edit entry' }))
    await textBox()
    expect(document.title).toBe('Edit Journal - Dailydots')
  })

  it('shows the character count while writing an entry', async () => {
    const user = renderAt('/new')
    const journalText = await textBox()

    expect(journalText).toHaveAccessibleDescription('0 characters')

    await user.type(journalText, 'Today')

    expect(screen.getByText('5 characters')).toBeInTheDocument()

    // A family emoji, a flag and a combining accent: three visible characters.
    fireEvent.change(journalText, { target: { value: '👨‍👩‍👧‍👦🇵🇹e\u0301' } })

    expect(screen.getByText('3 characters')).toBeInTheDocument()
  })

  it('moves focus to each missing field and rejects blank text', async () => {
    const user = renderAt('/new')
    const journalText = await textBox()
    const save = screen.getByRole('button', { name: 'Save entry' })

    const moodGroup = screen.getByRole('radiogroup', { name: 'Mood' })
    const happy = screen.getByRole('radio', { name: 'Happy' })
    expect(happy).toBeValid()
    expect(moodGroup).toBeValid()

    await user.click(save)
    expect(happy).toHaveFocus()
    expect(moodGroup).toHaveAttribute('aria-invalid', 'true')
    expect(moodGroup).toHaveAccessibleDescription('Choose a mood.')

    await user.click(screen.getByRole('radio', { name: 'Calm' }))
    await user.type(journalText, '   ')
    await user.click(save)

    expect(journalText).toHaveFocus()
    expect(journalText).toHaveAttribute('aria-invalid', 'true')
    expect(journalText).toHaveAccessibleDescription(
      'Write something before saving. 3 characters',
    )
    expect(storedEntries()).toEqual([])
  })

  it('locks the form without disabling its controls while saving', async () => {
    const onChange = vi.fn()
    const onSubmit = vi.fn()
    render(
      <JournalEntryForm
        values={{ mood: 'happy', text: 'In flight' }}
        submitLabel="Save entry"
        isSaving
        saveAttempt={1}
        onChange={onChange}
        onSubmit={onSubmit}
      />,
    )
    const user = userEvent.setup()
    const journalText = screen.getByRole('textbox', { name: 'Journal text' })
    const save = screen.getByRole('button', { name: 'Saving…' })

    await user.type(journalText, ' more')
    await user.click(screen.getByRole('radio', { name: 'Sad' }))
    await user.click(save)

    expect(screen.getByRole('status')).toHaveTextContent('Saving entry')
    expect(save).toHaveFocus()
    expect(save).toBeEnabled()
    expect(save).toHaveAttribute('aria-disabled', 'true')
    expect(journalText).toHaveAttribute('readonly')
    expect(screen.getByRole('radio', { name: 'Happy' })).toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('validates, then adds today’s entry from Home', async () => {
    const user = renderAt('/')
    const save = await screen.findByRole('button', { name: 'Save entry' })

    await user.click(save)
    expect(screen.getByText('Choose a mood.')).toBeInTheDocument()
    expect(storedEntries()).toEqual([])

    await user.click(screen.getByRole('radio', { name: 'Excited' }))
    await user.type(await textBox(), 'A quiet day')
    await user.click(save)

    expect(await screen.findByText('Entry saved.')).toHaveFocus()
    expect(storedEntries()).toMatchObject([
      { date: today, mood: 'excited', text: 'A quiet day' },
    ])
  })

  it('updates the existing entry when its date is chosen', async () => {
    seed(yesterday, 'Original')
    const user = renderAt('/new')
    await textBox()

    fireEvent.change(dateInput(), { target: { value: yesterday } })
    expect(await textBox()).toHaveValue('Original')

    await user.type(await textBox(), ' and more')
    await user.click(screen.getByRole('button', { name: 'Update entry' }))

    expect(await screen.findByText('Entry saved.')).toBeInTheDocument()
    expect(storedEntries()).toMatchObject([
      { date: yesterday, text: 'Original and more' },
    ])
  })

  it('shows journal moods in a navigable calendar', async () => {
    seed(today, 'Calendar entry')
    const user = renderAt('/journals')

    expect(
      await screen.findByRole('heading', { name: 'Mood calendar' }),
    ).toBeInTheDocument()
    const calendar = screen.getByRole('grid', {
      name: `Mood calendar for ${new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(new Date())}`,
    })
    expect(calendar).toBeInTheDocument()
    expect(
      screen.getByRole('link', {
        name: new RegExp(`${formatEntryDate(today)}.*Happy.*open entry`),
      }),
    ).toBeInTheDocument()
    expect(within(calendar).getByText('😊')).toBeVisible()
    expect(within(calendar).queryByText('Happy')).not.toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Mood key' })).toHaveTextContent(
      'Happy',
    )

    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Today' }))
  })

  it('moves a new draft to another empty date without asking', async () => {
    const user = renderAt('/new')
    await user.type(await textBox(), 'Belongs to yesterday')

    fireEvent.change(dateInput(), { target: { value: yesterday } })

    expect(dateInput()).toHaveValue(yesterday)
    expect(await textBox()).toHaveValue('Belongs to yesterday')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('selects any of the past seven dates by keyboard', async () => {
    const user = renderAt('/new')
    await textBox()
    const recentDates = within(
      screen.getByRole('group', { name: 'Quick Date Select' }),
    )
    expect(recentDates.getAllByRole('button')).toHaveLength(8)
    const todayChoice = recentDates.getByRole('button', {
      name: `Today, ${formatEntryDate(today)}`,
    })
    expect(todayChoice).toHaveTextContent('Today')
    expect(
      recentDates.getByRole('button', {
        name: `Yesterday, ${formatEntryDate(yesterday)}`,
      }),
    ).toHaveTextContent('Yesterday')

    const lastWeek = addDays(today, -7)
    const choice = recentDates.getByRole('button', {
      name: formatEntryDate(lastWeek),
    })
    choice.focus()
    await user.keyboard('{Enter}')

    expect(dateInput()).toHaveValue(lastWeek)
    expect(choice).toHaveAttribute('aria-current', 'date')
    await user.click(todayChoice)
    expect(dateInput()).toHaveValue(today)
    expect(todayChoice).toHaveAttribute('aria-current', 'date')
  })

  it('disables unavailable quick dates and respects the earliest date', () => {
    const onSelect = vi.fn()
    render(
      <EntryDateField
        date="1900-01-03"
        max="1900-01-03"
        disabled={false}
        isSelectable={(value) => value !== '1900-01-01'}
        onSelect={onSelect}
      />,
    )

    const choices = within(
      screen.getByRole('group', { name: 'Quick Date Select' }),
    )
    expect(choices.getAllByRole('button')).toHaveLength(3)
    expect(
      choices.getByRole('button', { name: formatEntryDate('1900-01-01') }),
    ).toBeDisabled()
  })

  it('waits until a typed date is finished before applying it', async () => {
    seed(yesterday, 'Original')
    renderAt('/new')
    await textBox()

    fireEvent.keyDown(dateInput(), { key: '1' })
    fireEvent.change(dateInput(), { target: { value: yesterday } })
    expect(await textBox()).toHaveValue('')

    fireEvent.blur(dateInput())
    expect(await screen.findByDisplayValue('Original')).toBeInTheDocument()
  })

  it('asks before a draft would replace another entry’s text', async () => {
    seed(earlier, 'Already written')
    const user = renderAt('/new')
    await user.type(await textBox(), 'Draft')

    await user.click(
      screen.getByRole('button', { name: formatEntryDate(earlier) }),
    )
    await user.click(
      await screen.findByRole('button', { name: 'Keep writing' }),
    )
    expect(dateInput()).toHaveValue(today)
    expect(await textBox()).toHaveValue('Draft')

    await user.click(
      screen.getByRole('button', { name: formatEntryDate(earlier) }),
    )
    await user.click(
      await screen.findByRole('button', { name: 'Discard changes' }),
    )
    expect(await textBox()).toHaveValue('Already written')
  })

  it('guards unsaved writing when leaving the page', async () => {
    const user = renderAt('/new')
    await user.type(await textBox(), 'Unsaved')

    await user.click(mainNav().getByRole('link', { name: 'My Journals' }))
    await user.click(
      await screen.findByRole('button', { name: 'Keep writing' }),
    )
    expect(await textBox()).toHaveValue('Unsaved')

    await user.click(mainNav().getByRole('link', { name: 'My Journals' }))
    await user.click(
      await screen.findByRole('button', { name: 'Discard changes' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'My Journals' }),
    ).toBeInTheDocument()
  })

  it('keeps the writing when saving fails', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })
    const user = renderAt('/new')
    await user.type(await textBox(), 'Do not lose me')
    await user.click(screen.getByRole('radio', { name: 'Sad' }))
    await user.click(screen.getByRole('button', { name: 'Save entry' }))

    const firstAlert = await screen.findByRole('alert')
    expect(firstAlert).toHaveTextContent('not saved')
    expect(await textBox()).toHaveValue('Do not lose me')

    // Screen readers only announce an alert again if it is inserted again.
    await user.click(screen.getByRole('button', { name: 'Save entry' }))
    await waitFor(() => expect(firstAlert).not.toBeInTheDocument())
    expect(screen.getByRole('alert')).toHaveTextContent('not saved')
  })

  it('deletes only after confirmation', async () => {
    seed(yesterday, 'Remove me')
    const user = renderAt('/journals')
    const name = `Delete entry for ${formatEntryDate(yesterday)}`

    await user.click(await screen.findByRole('button', { name }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(storedEntries()).toHaveLength(1)

    await user.click(screen.getByRole('button', { name }))
    await user.click(screen.getByRole('button', { name: 'Delete entry' }))

    expect(await screen.findByText(/No entries yet/)).toBeInTheDocument()
    expect(screen.getByText(/Deleted the entry for/)).toHaveFocus()
    expect(storedEntries()).toEqual([])
  })

  it('shows each journal entry date, mood, and full text in the list', async () => {
    const fullText =
      'A longer reflection that should stay visible.\nA second paragraph with more detail.'
    seed(yesterday, fullText)
    seed(earlier, 'Another complete journal entry')
    renderAt('/journals')

    const entries = await screen.findByRole('list', { name: 'Journal entries' })
    const firstEntry = within(entries).getAllByRole('listitem')[0]
    expect(
      within(firstEntry).getByRole('heading', {
        name: formatEntryDate(yesterday),
      }),
    ).toBeInTheDocument()
    expect(within(firstEntry).getByText('Happy')).toBeInTheDocument()
    const entryText = within(firstEntry).getByText(/A longer reflection/)
    expect(entryText).toHaveClass('whitespace-pre-wrap')
    expect(entryText.textContent).toBe(fullText)
    expect(
      within(entries).getByRole('heading', {
        name: formatEntryDate(earlier),
      }),
    ).toBeInTheDocument()
    expect(
      within(entries).getByText('Another complete journal entry'),
    ).toBeInTheDocument()
  })

  it('returns to the list after deleting from the entry page', async () => {
    seed(yesterday, 'Full text of the day')
    const user = renderAt(`/journals/${yesterday}`)

    expect(await screen.findByText('Full text of the day')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete entry' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete entry',
      }),
    )

    expect(await screen.findByText(/Deleted the entry for/)).toBeInTheDocument()
    expect(storedEntries()).toEqual([])
  })

  it('searches entry text and filters by mood', async () => {
    seed(today, 'Walked in the PARK', 'happy')
    seed(yesterday, 'Rainy walk home', 'sad')
    seed(earlier, 'Quiet evening', 'sad')
    const user = renderAt('/journals')
    const search = await screen.findByRole('searchbox', {
      name: 'Search entries',
    })
    const mood = screen.getByRole('combobox', { name: 'Mood' })
    const shownTexts = () =>
      screen
        .queryAllByText(/park|rainy|quiet/i)
        .map((element) => element.textContent)

    await user.type(search, '  park ')
    expect(shownTexts()).toEqual(['Walked in the PARK'])
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 1 of 3 entries',
    )

    await user.clear(search)
    await user.selectOptions(mood, 'sad')
    expect(shownTexts()).toEqual(['Rainy walk home', 'Quiet evening'])

    await user.type(search, 'walk')
    expect(shownTexts()).toEqual(['Rainy walk home'])
  })

  it('offers to clear filters that match nothing', async () => {
    seed(today, 'Walked in the park')
    const user = renderAt('/journals')
    const search = await screen.findByRole('searchbox', {
      name: 'Search entries',
    })

    await user.type(search, 'mountain')
    expect(screen.getByRole('status')).toHaveTextContent(
      'No entries match your search.',
    )
    expect(screen.queryByRole('list', { name: 'Journal entries' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
    expect(screen.getByText('Walked in the park')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  })

  it('remembers filters after visiting an entry', async () => {
    seed(today, 'Walked in the park')
    seed(yesterday, 'Quiet evening', 'sad')
    const user = renderAt('/journals')

    await user.type(
      await screen.findByRole('searchbox', { name: 'Search entries' }),
      'park',
    )
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Mood' }),
      'happy',
    )
    await user.click(screen.getByRole('link', { name: /^Open entry for/ }))
    await user.click(
      await screen.findByRole('link', { name: 'Back to My Journals' }),
    )

    expect(
      await screen.findByRole('searchbox', { name: 'Search entries' }),
    ).toHaveValue('park')
    expect(screen.getByRole('combobox', { name: 'Mood' })).toHaveValue('happy')
    expect(screen.queryByText('Quiet evening')).toBeNull()
  })
})
