import { describe, expect, it } from 'vitest'
import { NetworkError } from '../../../lib/errors'
import { addDays, toEntryDate } from '../../../utils/date'
import { JournalConflictError } from '../services/errors'
import { createSupabaseJournalService } from '../services/supabaseJournalService'
import { createFakeSupabase, json } from './fakeSupabase'

const today = toEntryDate(new Date())
const version = '2026-01-01T10:00:00.123456+00:00'

function row(entryDate: string, content = 'Saved text') {
  return {
    entry_date: entryDate,
    mood: '😊 Happy',
    content,
    created_at: version,
    updated_at: version,
  }
}

const input = { date: today, mood: 'happy', text: 'Mine' } as const

describe('Supabase journal service', () => {
  it('reads every page of entries', async () => {
    const pages = [[row(today)], [row(addDays(today, -1))]]
    const fake = createFakeSupabase(() =>
      json(pages.shift(), 206, { 'Content-Range': '0-0/2' }),
    )

    const entries = await createSupabaseJournalService(fake.getClient).list(
      'me',
    )
    expect(fake.requests[0].url.searchParams.get('user_id')).toBe('eq.me')

    expect(entries.map((entry) => entry.date)).toEqual([
      today,
      addDays(today, -1),
    ])
    expect(fake.requests[1].url.searchParams.get('offset')).toBe('1')
  })

  it('updates only the version the writer started from', async () => {
    const fake = createFakeSupabase(({ method }) =>
      json(method === 'PATCH' ? [] : [row(today, 'Theirs')]),
    )
    const service = createSupabaseJournalService(fake.getClient)

    await expect(
      service.save('me', { ...input, expectedUpdatedAt: version }),
    ).rejects.toThrow(JournalConflictError)
    expect(fake.requests[0].url.searchParams.get('user_id')).toBe('eq.me')
    expect(fake.requests[0].url.searchParams.get('updated_at')).toBe(
      `eq.${version}`,
    )
  })

  it('accepts a repeated save whose first response was lost', async () => {
    const fake = createFakeSupabase(({ method }) =>
      method === 'POST'
        ? json({ code: '23505', message: 'duplicate key' }, 409)
        : json([row(today, 'Mine')]),
    )
    const service = createSupabaseJournalService(fake.getClient)

    await expect(
      service.save('me', { ...input, expectedUpdatedAt: null }),
    ).resolves.toMatchObject({
      mood: 'happy',
      text: 'Mine',
      updatedAt: version,
    })
    expect(fake.requests[0].body).toMatchObject({
      user_id: 'me',
      mood: '😊 Happy',
    })
  })

  it('tells apart being unreachable from being refused', async () => {
    const offline = createFakeSupabase(() => {
      throw new TypeError('Failed to fetch')
    })
    await expect(
      createSupabaseJournalService(offline.getClient).list('me'),
    ).rejects.toThrow(NetworkError)

    const refused = createFakeSupabase(() =>
      json({ code: '23514', message: 'row contains: Dear diary' }, 400),
    )
    const save = createSupabaseJournalService(refused.getClient).save('me', {
      ...input,
      expectedUpdatedAt: null,
    })
    await expect(save).rejects.toThrow('23514')
    await expect(save).rejects.not.toThrow('Dear diary')
  })
})
