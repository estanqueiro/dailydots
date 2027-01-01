import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type DailydotsClient = SupabaseClient<Database>

const REQUEST_TIMEOUT_MS = 15_000

// supabase-js waits indefinitely by default, which would leave "Saving…" stuck.
function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeout])
    : timeout
  return fetch(input, { ...init, signal })
}

function buildClient(
  auth?: NonNullable<Parameters<typeof createClient>[2]>['auth'],
): DailydotsClient {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    throw new Error(
      'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY must be set',
    )
  }
  if (key.startsWith('sb_secret_')) {
    throw new Error('A secret Supabase key must never be used in the browser')
  }

  return createClient<Database>(url, key, {
    auth,
    global: { fetch: fetchWithTimeout },
    // TanStack Query owns retries.
    db: { retry: false },
  })
}

let client: DailydotsClient | undefined

export function getSupabase(): DailydotsClient {
  client ??= buildClient()
  return client
}

/** A second sign-in that leaves the stored session alone. */
export function createTemporarySupabase(): DailydotsClient {
  return buildClient({
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    storageKey: 'dailydots-temporary-auth',
  })
}
