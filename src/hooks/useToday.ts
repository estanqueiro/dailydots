import { useSyncExternalStore } from 'react'
import { toEntryDate, type EntryDate } from '../utils/date'

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', onChange)
  }
}

function getToday(): EntryDate {
  return toEntryDate(new Date())
}

/** Today's local date, kept current if the app stays open past midnight. */
export function useToday(): EntryDate {
  return useSyncExternalStore(subscribe, getToday)
}
