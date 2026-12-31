import type { APIRoute } from 'astro'
import { and, eq, isNull, or } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { comments } from '@/db/schema'
import { asNumber, asString, errorJson, json, parseBody } from '@/lib/api/body'
import { getCurrentUser } from '@/lib/auth/session'
import { targetIsPublished, targetWhere } from '@/lib/data/comments'
import type { CommentResponse, CommentTarget } from '@/types/content'

const targetSchema = z.enum(['REVIEW', 'ANIME', 'MOVIE'])

const createSchema = z.object({
  targetType: targetSchema,
  targetId: z.coerce.number().int().positive(),
  content: z.string().trim().min(1, '评论内容不能为空').max(2000, '评论最多 2000 字'),
  parentId: z.coerce.number().int().positive().optional().nullable(),
})

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user) return errorJson('UNAUTHORIZED', '请先登录后再评论', 401)

  const { json: body, form } = await parseBody(request)
  const rawParent = body?.parentId ?? form?.get('parentId')

  const parsed = createSchema.safeParse({
    targetType: asString(body?.targetType) || asString(form?.get('targetType')),
    targetId: asNumber(body?.targetId ?? form?.get('targetId')),
    content: asString(body?.content) || asString(form?.get('content')),
    parentId: rawParent === null || rawParent === '' || rawParent === undefined ? null : asNumber(rawParent),
  })

  if (!parsed.success) {
    return errorJson('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '评论格式不正确', 400)
  }

  const { targetType, targetId, content, parentId } = parsed.data

  if (!(await targetIsPublished(targetType as CommentTarget, targetId))) {
    return errorJson('TARGET_NOT_FOUND', '内容不存在或已下线', 404)
  }

  if (!parentId) {
    // Preserve the legacy rule: one top-level comment per user per target.
    const existing = db
      .select({ id: comments.id })
      .from(comments)
      .where(
        and(
          targetWhere(targetType as CommentTarget, targetId),
          eq(comments.userId, user.userId),
          isNull(comments.parentId),
        ),
      )
      .limit(1)
      .all()[0]

    if (existing) {
      db.update(comments)
        .set({ content, updatedAt: new Date() })
        .where(eq(comments.id, existing.id))
        .run()
      const payload: CommentResponse = { ok: true, updated: true }
      return json(payload)
    }
  } else {
    const parent = db
      .select({ id: comments.id, reviewId: comments.reviewId, animeId: comments.animeId, movieId: comments.movieId })
      .from(comments)
      .where(eq(comments.id, parentId))
      .limit(1)
      .all()[0]

    const sameTarget =
      parent &&
      (targetType === 'REVIEW'
        ? parent.reviewId === targetId
        : targetType === 'ANIME'
          ? parent.animeId === targetId
          : parent.movieId === targetId)

    if (!parent || !sameTarget) return errorJson('PARENT_NOT_FOUND', '回复的评论不存在', 404)
  }

  db.insert(comments)
    .values({
      userId: user.userId,
      content,
      parentId: parentId ?? null,
      reviewId: targetType === 'REVIEW' ? targetId : null,
      animeId: targetType === 'ANIME' ? targetId : null,
      movieId: targetType === 'MOVIE' ? targetId : null,
    })
    .run()

  const payload: CommentResponse = { ok: true }
  return json(payload)
}

export const DELETE: APIRoute = async ({ request, cookies, locals, url }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user) return errorJson('UNAUTHORIZED', '请先登录', 401)

  let id = Number(url.searchParams.get('id'))
  if (!Number.isInteger(id) || id <= 0) {
    const { json: body } = await parseBody(request)
    id = Number(body?.id)
  }
  if (!Number.isInteger(id) || id <= 0) {
    return errorJson('BAD_REQUEST', '缺少评论 id', 400)
  }

  const comment = db
    .select({ id: comments.id, userId: comments.userId })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1)
    .all()[0]
  if (!comment) return errorJson('NOT_FOUND', '评论不存在', 404)

  const isOwner = comment.userId === user.userId
  const isEditor = user.role === 'ADMIN' || user.role === 'EDITOR'
  if (!isOwner && !isEditor) return errorJson('FORBIDDEN', '没有删除权限', 403)

  // Delete the comment and its direct replies (same behaviour as before).
  db.delete(comments)
    .where(or(eq(comments.id, id), eq(comments.parentId, id)))
    .run()

  return json({ ok: true })
}
