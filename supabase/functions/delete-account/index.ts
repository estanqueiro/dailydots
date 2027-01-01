// Deletes the calling user. Their entries go with them through the
// `on delete cascade` foreign key.
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

const reply = (status: number) =>
  new Response(null, { status, headers: corsHeaders })

/** Reads the current API keys, falling back to the legacy variable. */
function apiKey(keysName: string, legacyName: string): string {
  const keys = Deno.env.get(keysName)
  const key = keys ? JSON.parse(keys).default : Deno.env.get(legacyName)
  if (!key) throw new Error(`${keysName} is not set`)
  return key
}

function connect(key: string) {
  return createClient(Deno.env.get('SUPABASE_URL')!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return reply(204)
  if (request.method !== 'POST') return reply(405)

  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!token) return reply(401)

  const admin = connect(
    apiKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY'),
  )
  // Who to delete comes only from the verified token, never from the body.
  const { data, error } = await admin.auth.getUser(token)
  const user = data.user
  if (error || !user) return reply(401)
  if (user.is_anonymous || !user.email) return reply(400)

  const body = await request.json().catch(() => null)
  if (typeof body?.password !== 'string') return reply(400)

  // An open session alone is not enough to destroy a journal.
  const check = await connect(
    apiKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'),
  ).auth.signInWithPassword({ email: user.email, password: body.password })
  if (check.error) {
    return reply(check.error.code === 'invalid_credentials' ? 403 : 500)
  }

  const deleted = await admin.auth.admin.deleteUser(user.id)
  return reply(deleted.error ? 500 : 204)
})
