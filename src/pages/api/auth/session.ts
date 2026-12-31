import type { APIRoute } from 'astro'

import { json } from '@/lib/api/body'

export const GET: APIRoute = async ({ locals }) => {
  return json({ user: locals.user })
}
