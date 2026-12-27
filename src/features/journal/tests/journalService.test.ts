import { describe, expect, it } from 'vitest'
import { addDays, toEntryDate } from '../../../utils/date'
import {
  createLocalStorageJournalService,
  STORAGE_KEY,
} from '../services/localStorageJournalService'

const today = toEntryDate(new Date())

describe('localStorage journal service', () => {
  it('keeps one entry per day and updates it on a second save', async () => {
    const service = createLocalStorageJournalService()
    const first = await service.save({
      date: today,
      mood: 'okay',
      text: 'Morning',
    })
    await service.save({ date: today, mood: 'good', text: 'Evening' })

    await expect(service.list()).resolves.toEqual([
      expect.objectContaining({
        mood: 'good',
        text: 'Evening',
        createdAt: first.createdAt,
      }),
    ])
  })

  it('rejects entries dated in the future', async () => {
    const service = createLocalStorageJournalService()

    await expect(
      service.save({ date: addDays(today, 1), mood: 'good', text: 'Soon' }),
    ).rejects.toThrow('future')
  })

  it('never overwrites stored data it cannot read', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{damaged')
    const service = createLocalStorageJournalService()

    await expect(
      service.save({ date: today, mood: 'good', text: 'New' }),
    ).rejects.toThrow()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{damaged')
  })
})
