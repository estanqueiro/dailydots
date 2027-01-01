import { act, render, screen } from '@testing-library/react'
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
  },
}))

const guest: AuthUser = { id: 'test-user', email: null, isAnonymous: true }
const account: AuthUser = {
  id: 'account-id',
  email: 'me@example.com',
  isAnonymous: false,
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
})

describe('route protection', () => {
  it('does not redirect before the session is known', () => {
    fake.user = undefined
    const { router } = renderAt('/account')

    expect(screen.getByRole('status')).toHaveTextContent('Opening')
    expect(router.state.location.pathname).toBe('/account')
  })

  it('asks a signed-out visitor to sign in, then returns them', async () => {
    fake.user = null
    const { router, user } = renderAt('/account')

    await signIn(user)

    expect(await heading('Account')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/account')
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

    await screen.findByRole('link', { name: 'Account' })
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('the signed-in user on Home', () => {
  it('shows the email and signs out', async () => {
    fake.user = account
    fake.signOut.mockResolvedValue(null)
    const { router, user } = renderAt('/')

    expect(await screen.findByText('me@example.com')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await heading('Sign in')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
  })

  it('offers no sign out to a guest', async () => {
    renderAt('/')

    await heading('Home')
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
