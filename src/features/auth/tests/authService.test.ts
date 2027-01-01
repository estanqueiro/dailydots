import { describe, expect, it, vi } from 'vitest'
import type { DailydotsClient } from '../../../lib/supabase/client'
import { createAuthService, HAS_ACCOUNT_KEY } from '../services/authService'

vi.unmock('../services/authService')

const guest = { id: 'guest-id', is_anonymous: true }

function fakeClient(auth: Record<string, unknown>) {
  return { auth } as unknown as DailydotsClient
}

function setup(session: unknown, error: Error | null = null) {
  const auth = {
    getSession: vi.fn().mockResolvedValue({ data: { session }, error }),
    signInAnonymously: vi
      .fn()
      .mockResolvedValue({ data: { user: guest }, error: null }),
    setSession: vi.fn(),
  }
  const temporary = {
    signInWithPassword: vi.fn().mockResolvedValue({
      data: { user: { id: 'account-id' }, session: {} },
      error: null,
    }),
  }
  const service = createAuthService(
    () => fakeClient(auth),
    () => fakeClient(temporary),
  )
  return { auth, service }
}

describe('opening a session', () => {
  it('creates one guest when asked twice at once', async () => {
    const { auth, service } = setup(null)

    await Promise.all([service.start(), service.start()])

    expect(auth.signInAnonymously).toHaveBeenCalledOnce()
  })

  it('reuses a stored session', async () => {
    const { auth, service } = setup({ user: guest })

    await expect(service.start()).resolves.toMatchObject({ id: 'guest-id' })
    expect(auth.signInAnonymously).not.toHaveBeenCalled()
  })

  it('never replaces a session it could not restore', async () => {
    const { auth, service } = setup(null, new Error('offline'))

    await expect(service.start()).rejects.toThrow('restored')
    expect(auth.signInAnonymously).not.toHaveBeenCalled()
  })

  it('does not give a signed-out account holder a new guest journal', async () => {
    window.localStorage.setItem(HAS_ACCOUNT_KEY, 'true')
    const { auth, service } = setup(null)

    await expect(service.start()).resolves.toBeNull()
    expect(auth.signInAnonymously).not.toHaveBeenCalled()
  })
})

describe('signing in with entries to carry over', () => {
  it('keeps the guest session when they cannot be copied', async () => {
    const { auth, service } = setup({ user: guest })

    await expect(
      service.signIn('a@b.co', 'password', () =>
        Promise.reject(new Error('copy failed')),
      ),
    ).rejects.toThrow('copy failed')
    expect(auth.setSession).not.toHaveBeenCalled()
  })

  describe('profile name', () => {
    it('saves user metadata and returns the updated profile', async () => {
      const updateUser = vi.fn().mockResolvedValue({
        data: {
          user: {
            id: 'account-id',
            email: 'me@example.com',
            user_metadata: { name: 'Taylor' },
            created_at: '2026-03-01T10:00:00Z',
            last_sign_in_at: '2026-12-01T12:00:00Z',
          },
        },
        error: null,
      })
      const service = createAuthService(() => fakeClient({ updateUser }))

      await expect(service.setName('Taylor')).resolves.toMatchObject({
        name: 'Taylor',
        registeredAt: '2026-03-01T10:00:00Z',
        lastSignedInAt: '2026-12-01T12:00:00Z',
      })
      expect(updateUser).toHaveBeenCalledWith({ data: { name: 'Taylor' } })
    })

    it('reports an update failure', async () => {
      const updateUser = vi.fn().mockResolvedValue({
        data: { user: null },
        error: { code: 'network' },
      })
      const service = createAuthService(() => fakeClient({ updateUser }))

      await expect(service.setName('Taylor')).rejects.toThrow()
    })
  })
})
