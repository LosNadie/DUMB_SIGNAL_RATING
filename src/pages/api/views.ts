import type { APIRoute } from 'astro'
import { sql } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { anime, movie, reviews } from '@/db/schema'
import { errorJson, json } from '@/lib/api/body'
import type { ViewsResponse } from '@/types/content'

const schema = z.object({
  type: z.enum(['review', 'anime', 'movie']),
  id: z.number().int().positive(),
})

export const POST: APIRoute = async ({ request }) => {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorJson('BAD_REQUEST', 'invalid JSON', 400)
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return errorJson('BAD_REQUEST', 'invalid payload', 400)
  }

  const { type, id } = parsed.data

  try {
    if (type === 'review') {
      db.update(reviews)
        .set({ views: sql`${reviews.views} + 1` })
        .where(sql`${reviews.id} = ${id} AND ${reviews.status} = 'PUBLISHED'`)
        .run()
    } else if (type === 'anime') {
      db.update(anime)
        .set({ views: sql`${anime.views} + 1` })
        .where(sql`${anime.id} = ${id} AND ${anime.status} = 'PUBLISHED'`)
        .run()
    } else {
      db.update(movie)
        .set({ views: sql`${movie.views} + 1` })
        .where(sql`${movie.id} = ${id} AND ${movie.status} = 'PUBLISHED'`)
        .run()
    }
  } catch {
    // Counting views must never break the page.
    const degraded: ViewsResponse = { ok: false }
    return json(degraded, 202)
  }

  const response: ViewsResponse = { ok: true }
  return json(response)
}

