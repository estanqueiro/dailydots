import { describe, expect, it } from 'vitest'
import {
  createLocalEntryImport,
  type LocalEntryImport,
} from '../services/importLocalEntries'
import { STORAGE_KEY } from '../services/localStorageJournalService'
import { createFakeSupabase, json, type FakeRequest } from './fakeSupabase'

const stored = JSON.stringify(
  ['2026-01-01', '2026-01-02'].map((date) => ({
    date,
    mood: 'happy',
    text: `Entry ${date}`,
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  })),
)

function setUp(respond: (request: FakeRequest) => Response): {
  entryImport: LocalEntryImport
  requests: FakeRequest[]
} {
  window.localStorage.setItem(STORAGE_KEY, stored)
  const fake = createFakeSupabase(respond)
  return {
    entryImport: createLocalEntryImport(fake.getClient),
    requests: fake.requests,
  }
}

describe('local entry import', () => {
  it('adds missing days only, keeps the local copy, and asks once', async () => {
    const { entryImport, requests } = setUp(() =>
      json([{ entry_date: '2026-01-02' }], 201),
    )
    await expect(entryImport.pendingCount('user')).resolves.toBe(2)

    await expect(entryImport.run('user')).resolves.toEqual({
      imported: 1,
      skipped: 1,
      failed: 0,
    })

    expect(requests[0].body).toMatchObject([
      { mood: '😊 Happy' },
      { mood: '😊 Happy' },
    ])
    expect(requests[0].headers.get('Prefer')).toContain(
      'resolution=ignore-duplicates',
    )
    expect(requests[0].url.searchParams.get('on_conflict')).toBe(
      'user_id,entry_date',
    )
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(stored)
    await expect(entryImport.pendingCount('user')).resolves.toBe(0)
  })

  it('imports what it can and offers the rest again', async () => {
    const { entryImport } = setUp(({ body }) =>
      JSON.stringify(body).includes('2026-01-01')
        ? json({ code: '23514' }, 400)
        : json([{ entry_date: '2026-01-02' }], 201),
    )

    await expect(entryImport.run('user')).resolves.toEqual({
      imported: 1,
      skipped: 0,
      failed: 1,
    })
    await expect(entryImport.pendingCount('user')).resolves.toBe(2)
  })
})
