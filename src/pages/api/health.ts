import type { APIRoute } from 'astro'

import { sqlite } from '@/db'
import { json } from '@/lib/api/body'
import type { HealthResponse } from '@/types/content'

export const GET: APIRoute = async () => {
  try {
    sqlite.prepare('SELECT 1').get()
    const ok: HealthResponse = { status: 'ok', db: 'up' }
    return json(ok)
  } catch {
    const degraded: HealthResponse = { status: 'degraded', db: 'down' }
    return json(degraded, 503)
  }
}
