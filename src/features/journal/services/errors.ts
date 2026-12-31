import { NetworkError } from '../../../lib/errors'

/** The saved entry is no longer the one the writer started from. */
export class JournalConflictError extends Error {
  override readonly name = 'JournalConflictError'

  constructor() {
    super('The entry for this day was changed elsewhere')
  }
}

export type SaveFailure = 'offline' | 'conflict' | 'failed'

export function toSaveFailure(error: Error | null): SaveFailure | undefined {
  if (!error) return undefined
  if (error instanceof NetworkError) return 'offline'
  if (error instanceof JournalConflictError) return 'conflict'
  return 'failed'
}
