import { describe, expect, it, vi } from 'vitest'
import type { DailydotsClient } from '../../../lib/supabase/client'
import { createSessionService } from '../services/sessionService'

vi.unmock('../services/sessionService')

function fakeAuth(stored: { userId?: string; error?: Error }) {
  const calls = { signIns: 0 }
  const client = {
    auth: {
      getSession: async () => ({
        data: {
          session: stored.userId ? { user: { id: stored.userId } } : null,
        },
        error: stored.error ?? null,
      }),
      signInAnonymously: async () => {
        calls.signIns += 1
        return { data: { user: { id: 'new-user' } }, error: null }
      },
    },
  } as unknown as DailydotsClient
  return { service: createSessionService(() => client), calls }
}

describe('session service', () => {
  it('signs in anonymously once when there is no session', async () => {
    const { service, calls } = fakeAuth({})

    await expect(
      Promise.all([service.ensureSession(), service.ensureSession()]),
    ).resolves.toEqual(['new-user', 'new-user'])
    expect(calls.signIns).toBe(1)
  })

  it('reuses a stored session', async () => {
    const { service, calls } = fakeAuth({ userId: 'returning-user' })

    await expect(service.ensureSession()).resolves.toBe('returning-user')
    expect(calls.signIns).toBe(0)
  })

  it('never replaces a session it failed to restore', async () => {
    const { service, calls } = fakeAuth({ error: new Error('offline') })

    await expect(service.ensureSession()).rejects.toThrow()
    expect(calls.signIns).toBe(0)
  })
})
