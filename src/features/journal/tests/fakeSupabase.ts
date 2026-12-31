import { createClient } from '@supabase/supabase-js'
import type { DailydotsClient } from '../../../lib/supabase/client'
import type { Database } from '../../../lib/supabase/database.types'

export interface FakeRequest {
  method: string
  url: URL
  headers: Headers
  body: unknown
}

/** A real Supabase client whose requests are answered by `respond`. */
export function createFakeSupabase(
  respond: (request: FakeRequest) => Response,
): { getClient: () => DailydotsClient; requests: FakeRequest[] } {
  const requests: FakeRequest[] = []
  const client = createClient<Database>(
    'https://example.supabase.co',
    'sb_publishable_test',
    {
      auth: { persistSession: false, autoRefreshToken: false },
      db: { retry: false },
      global: {
        fetch: async (input, init) => {
          const request: FakeRequest = {
            method: init?.method ?? 'GET',
            url: new URL(String(input)),
            headers: new Headers(init?.headers),
            body:
              typeof init?.body === 'string'
                ? JSON.parse(init.body)
                : undefined,
          }
          requests.push(request)
          return respond(request)
        },
      },
    },
  )
  return { getClient: () => client, requests }
}

export function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}
