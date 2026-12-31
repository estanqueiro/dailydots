import { describe, expect, it } from 'vitest'
import { addDays, toEntryDate } from '../../../utils/date'
import { JournalConflictError } from '../services/errors'
import {
  createLocalStorageJournalService,
  STORAGE_KEY,
} from '../services/localStorageJournalService'

const today = toEntryDate(new Date())
const newEntry = { expectedUpdatedAt: null }

describe('localStorage journal service', () => {
  it('keeps one entry per day and updates it on a second save', async () => {
    const service = createLocalStorageJournalService()
    const first = await service.save({
      ...newEntry,
      date: today,
      mood: 'okay',
      text: 'Morning',
    })
    await service.save({
      date: today,
      mood: 'good',
      text: 'Evening',
      expectedUpdatedAt: first.updatedAt,
    })

    await expect(service.list()).resolves.toEqual([
      expect.objectContaining({
        mood: 'good',
        text: 'Evening',
        createdAt: first.createdAt,
      }),
    ])
  })

  it('refuses to replace a version the writer has not seen', async () => {
    const service = createLocalStorageJournalService()
    const entry = { ...newEntry, date: today, mood: 'good' } as const
    await service.save({ ...entry, text: 'From the other tab' })

    await expect(service.save({ ...entry, text: 'Mine' })).rejects.toThrow(
      JournalConflictError,
    )
    await expect(service.list()).resolves.toMatchObject([
      { text: 'From the other tab' },
    ])
  })

  it('rejects entries dated in the future', async () => {
    const service = createLocalStorageJournalService()

    await expect(
      service.save({
        ...newEntry,
        date: addDays(today, 1),
        mood: 'good',
        text: 'Soon',
      }),
    ).rejects.toThrow('future')
  })

  it('never overwrites stored data it cannot read', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{damaged')
    const service = createLocalStorageJournalService()

    await expect(
      service.save({ ...newEntry, date: today, mood: 'good', text: 'New' }),
    ).rejects.toThrow()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{damaged')
  })
})
