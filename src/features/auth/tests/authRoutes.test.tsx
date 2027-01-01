import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../../app/App'
import { routes } from '../../../app/routes/routes'
import { toEntryDate } from '../../../utils/date'
import { journalService } from '../../journal/services/journalService'
import type { AuthUser } from '../types'

const fake = vi.hoisted(() => ({
  user: undefined as AuthUser | null | undefined,
  emit: (() => {}) as (user: AuthUser | null) => void,
  signIn: vi.fn(),
  continueAsGuest: vi.fn(),
  signOut: vi.fn(),
  setName: vi.fn(),
}))

vi.mock('../services/authService', () => ({
  authService: {
    start: () => new Promise(() => {}),
    getKnownUser: () => fake.user,
    subscribe: (onChange: (user: AuthUser | null) => void) => {
      fake.emit = onChange
      return () => {}
    },
    signIn: fake.signIn,
    continueAsGuest: fake.continueAsGuest,
    signOut: fake.signOut,
    setName: fake.setName,
  },
}))

const guest: AuthUser = { id: 'test-user', email: null, isAnonymous: true }
const account: AuthUser = {
  id: 'account-id',
  email: 'me@example.com',
  isAnonymous: false,
  name: 'Alex',
  registeredAt: '2026-03-01T10:00:00Z',
  lastSignedInAt: '2026-12-01T12:00:00Z',
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<App router={router} />)
  return { router, user: userEvent.setup() }
}

const heading = (name: string) =>
  screen.findByRole('heading', { level: 1, name })

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText('Email'), 'me@example.com')
  await user.type(screen.getByLabelText('Password'), 'password')
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

beforeEach(() => {
  fake.user = guest
  fake.signIn.mockReset().mockResolvedValue(account)
  fake.setName.mockReset()
  fake.signOut.mockReset()
})

describe('route protection', () => {
  it('does not redirect before the session is known', () => {
    fake.user = undefined
    const { router } = renderAt('/profile')

    expect(screen.getByRole('status')).toHaveTextContent('Opening')
    expect(router.state.location.pathname).toBe('/profile')
  })

  it('asks a signed-out visitor to sign in, then returns them', async () => {
    fake.user = null
    const { router, user } = renderAt('/profile')

    await signIn(user)

    expect(await heading('Profile')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/profile')
  })

  it('takes a signed-out visitor who continues as a guest to the page', async () => {
    fake.user = null
    fake.continueAsGuest.mockResolvedValue(guest)
    const { router, user } = renderAt('/journals')

    await user.click(
      await screen.findByRole('button', { name: 'Continue as guest' }),
    )

    expect(await heading('My Journals')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/journals')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('sends a guest who has no password to set to sign-up', async () => {
    const { router } = renderAt('/set-password')

    expect(await heading('Create account')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-up')
  })

  it('sends an account holder away from sign-in', async () => {
    fake.user = account
    const { router } = renderAt('/sign-in')

    await screen.findByRole('link', { name: 'My profile' })
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('profile', () => {
  it('opens from the profile icon and signs out from the profile', async () => {
    fake.user = account
    fake.signOut.mockResolvedValue(null)
    const { router, user } = renderAt('/')

    await heading('Home')
    expect(screen.queryByText('me@example.com')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Sign out' }),
    ).not.toBeInTheDocument()
    const profileLink = screen.getByRole('link', { name: 'My profile' })
    const header = screen
      .getAllByRole('banner')
      .find((element) => element.contains(profileLink))
    expect(header).toContainElement(
      screen.getByRole('link', { name: 'Daily Journal' }),
    )
    expect(
      within(screen.getByRole('navigation', { name: 'Main' })).queryByRole(
        'link',
        { name: 'My profile' },
      ),
    ).not.toBeInTheDocument()
    await user.click(profileLink)
    expect(await heading('Profile')).toBeInTheDocument()
    expect(profileLink).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('me@example.com')).toBeInTheDocument()
    expect(screen.getByText('Registered on')).toBeInTheDocument()
    expect(screen.getByText('Last logged in')).toBeInTheDocument()
    const formatDate = (value: string) =>
      new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(value))
    expect(
      screen.getByText(formatDate('2026-03-01T10:00:00Z')),
    ).toBeInTheDocument()
    expect(
      screen.getByText(formatDate('2026-12-01T12:00:00Z')),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Alex')
    expect(
      screen.queryByRole('textbox', { name: 'Email' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await heading('Sign in')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
  })

  it('lets a keyboard user open the profile and save a name', async () => {
    fake.user = account
    fake.setName.mockResolvedValue({ ...account, name: 'Taylor' })
    const { user } = renderAt('/')

    await heading('Home')
    await user.tab()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Daily Journal' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'My profile' })).toHaveFocus()
    await user.keyboard('{Enter}')
    await heading('Profile')
    await user.tab()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    await user.clear(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('Taylor')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Save name' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(await screen.findByText('Name saved.')).toBeInTheDocument()
  })

  it('saves a name and shows confirmation', async () => {
    fake.user = account
    fake.setName.mockResolvedValue({ ...account, name: 'Taylor' })
    const { user } = renderAt('/profile')

    const name = await screen.findByRole('textbox', { name: 'Name' })
    await user.clear(name)
    await user.type(name, 'Taylor')
    await user.click(screen.getByRole('button', { name: 'Save name' }))

    expect(fake.setName).toHaveBeenCalledWith('Taylor')
    expect(await screen.findByText('Name saved.')).toBeInTheDocument()
    expect(name).toHaveValue('Taylor')
  })

  it('preserves the entered name when saving fails', async () => {
    fake.user = account
    fake.setName.mockRejectedValue(new Error('offline'))
    const { user } = renderAt('/profile')

    const name = await screen.findByRole('textbox', { name: 'Name' })
    await user.clear(name)
    await user.type(name, 'Taylor')
    await user.click(screen.getByRole('button', { name: 'Save name' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Try again')
    expect(name).toHaveValue('Taylor')
  })

  it('redirects the old account address to profile', async () => {
    fake.user = account
    const { router } = renderAt('/account')
    expect(await heading('Profile')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/profile')
  })

  it('offers no sign out to a guest', async () => {
    renderAt('/profile')

    await heading('Profile')
    expect(
      screen.getByRole('link', { name: 'Create account' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Sign out' }),
    ).not.toBeInTheDocument()
  })
})

describe('signing in as a guest with entries', () => {
  beforeEach(async () => {
    await journalService.save(guest.id, {
      date: toEntryDate(new Date()),
      mood: 'happy',
      text: 'Guest writing',
      expectedUpdatedAt: null,
    })
  })

  it('copies them unless the writer declines', async () => {
    const { user } = renderAt('/sign-in')
    expect(
      await screen.findByRole('checkbox', { name: /Copy my guest entries/ }),
    ).toBeChecked()

    await signIn(user)

    expect(fake.signIn).toHaveBeenCalledWith(
      'me@example.com',
      'password',
      expect.any(Function),
    )
  })

  it('leaves them behind when unchecked', async () => {
    const { user } = renderAt('/sign-in')

    await user.click(await screen.findByRole('checkbox'))
    await signIn(user)

    expect(fake.signIn).toHaveBeenCalledWith(
      'me@example.com',
      'password',
      undefined,
    )
  })
})

describe('a session that ends while writing', () => {
  it('keeps the writing on screen and stops saving', async () => {
    const { user } = renderAt('/new')
    const text = await screen.findByRole('textbox', { name: 'Journal text' })
    await user.type(text, 'Unsaved')

    act(() => fake.emit(null))

    expect(screen.getByRole('alert')).toHaveTextContent('session has ended')
    expect(text).toHaveValue('Unsaved')
    await user.click(screen.getByRole('radio', { name: 'Happy' }))
    await user.click(screen.getByRole('button', { name: 'Save entry' }))
    await expect(journalService.list(guest.id)).resolves.toEqual([])
  })
})
