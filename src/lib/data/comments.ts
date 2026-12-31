import { and, asc, eq, sql, type SQL } from 'drizzle-orm'

import { db } from '@/db'
import { anime, comments, movie, reviews } from '@/db/schema'
import type { CommentNode, CommentTarget } from '@/types/content'

/**
 * Comments on Drizzle + SQLite. Same exports as the old Prisma module:
 * `targetWhere`, `listComments`, `countComments`, `CommentTarget`, `CommentView`.
 */

export type { CommentTarget }
export type CommentView = CommentNode

/** WHERE fragment matching a polymorphic comment target. */
export function targetWhere(type: CommentTarget, id: number): SQL {
  if (type === 'REVIEW') return eq(comments.reviewId, id)
  if (type === 'ANIME') return eq(comments.animeId, id)
  return eq(comments.movieId, id)
}

/**
 * Comments for one target, ordered oldest first and grouped one level deep
 * (the schema only supports direct replies).
 */
export async function listComments(type: CommentTarget, id: number): Promise<CommentNode[]> {
  const rows = await db.query.comments.findMany({
    where: targetWhere(type, id),
    orderBy: [asc(comments.createdAt), asc(comments.id)],
    with: { user: true as const },
  })

  interface Row {
    id: number
    content: string
    parentId: number | null
    createdAt: Date
    user: { id: number; username: string; avatar: string | null }
  }

  const roots: CommentNode[] = []
  const byId = new Map<number, CommentNode>()

  const flat = rows as Row[]
  for (const row of flat) {
    if (row.parentId !== null) continue
    const view: CommentNode = {
      id: row.id,
      content: row.content,
      parentId: null,
      createdAt: row.createdAt,
      user: row.user,
      replies: [],
    }
    roots.push(view)
    byId.set(row.id, view)
  }
  for (const row of flat) {
    if (row.parentId === null) continue
    const parent = byId.get(row.parentId)
    const view: CommentNode = {
      id: row.id,
      content: row.content,
      parentId: row.parentId,
      createdAt: row.createdAt,
      user: row.user,
      replies: [],
    }
    if (parent) {
      parent.replies.push(view)
    } else {
      // Orphaned reply (parent deleted) — surface it as a root comment.
      roots.push(view)
    }
  }

  return roots
}

export async function countComments(type: CommentTarget, id: number): Promise<number> {
  return db.$count(comments, targetWhere(type, id))
}

/** Verify a comment target exists AND is published (API-side guard). */
export async function targetIsPublished(type: CommentTarget, id: number): Promise<boolean> {
  const table = type === 'REVIEW' ? reviews : type === 'ANIME' ? anime : movie
  const statusColumn =
    type === 'REVIEW' ? reviews.status : type === 'ANIME' ? anime.status : movie.status
  const idColumn = type === 'REVIEW' ? reviews.id : type === 'ANIME' ? anime.id : movie.id

  const rows = await db
    .select({ one: sql`1` })
    .from(table)
    .where(and(eq(idColumn, id), eq(statusColumn, 'PUBLISHED')))
    .limit(1)
  return rows.length > 0
}
