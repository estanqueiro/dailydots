import { describe, expect, it } from 'vitest'
import { addDays, toEntryDate } from '../../../utils/date'
import { JournalConflictError } from '../services/errors'
import {
  createLocalStorageJournalService,
  STORAGE_KEY,
} from '../services/localStorageJournalService'

const today = toEntryDate(new Date())
const newEntry = { expectedUpdatedAt: null }
const owner = 'test-user'

describe('localStorage journal service', () => {
  it('keeps one entry per day and updates it on a second save', async () => {
    const service = createLocalStorageJournalService()
    const first = await service.save(owner, {
      ...newEntry,
      date: today,
      mood: 'neutral',
      text: 'Morning',
    })
    await service.save(owner, {
      date: today,
      mood: 'happy',
      text: 'Evening',
      expectedUpdatedAt: first.updatedAt,
    })

    await expect(service.list(owner)).resolves.toEqual([
      expect.objectContaining({
        mood: 'happy',
        text: 'Evening',
        createdAt: first.createdAt,
      }),
    ])
  })

  it('refuses to replace a version the writer has not seen', async () => {
    const service = createLocalStorageJournalService()
    const entry = { ...newEntry, date: today, mood: 'happy' } as const
    await service.save(owner, { ...entry, text: 'From the other tab' })

    await expect(
      service.save(owner, { ...entry, text: 'Mine' }),
    ).rejects.toThrow(JournalConflictError)
    await expect(service.list(owner)).resolves.toMatchObject([
      { text: 'From the other tab' },
    ])
  })

  it('rejects entries dated in the future', async () => {
    const service = createLocalStorageJournalService()

    await expect(
      service.save(owner, {
        ...newEntry,
        date: addDays(today, 1),
        mood: 'happy',
        text: 'Soon',
      }),
    ).rejects.toThrow('future')
  })

  it('never overwrites stored data it cannot read', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{damaged')
    const service = createLocalStorageJournalService()

    await expect(
      service.save(owner, {
        ...newEntry,
        date: today,
        mood: 'happy',
        text: 'New',
      }),
    ).rejects.toThrow()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{damaged')
  })

  it('reads entries saved with the original moods as current moods', async () => {
    const moods = ['great', 'good', 'okay', 'low', 'rough']
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        moods.map((mood, index) => ({
          date: addDays(today, -index),
          mood,
          text: 'Earlier version',
          createdAt: '2026-01-02T00:00:00.000Z',
          updatedAt: '2026-01-02T00:00:00.000Z',
        })),
      ),
    )

    const entries = await createLocalStorageJournalService().list(owner)

    expect(entries.map((entry) => entry.mood)).toEqual([
      'excited',
      'happy',
      'neutral',
      'sad',
      'frustrated',
    ])
  })
})
