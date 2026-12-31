import type { APIRoute } from 'astro'

import { clearSessionCookie } from '@/lib/auth/session'
import { json } from '@/lib/api/body'

export const POST: APIRoute = async ({ cookies }) => {
  clearSessionCookie(cookies)
  return json({ ok: true })
}
