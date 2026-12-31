import type { APIRoute } from 'astro'
import { z } from 'zod'

import { errorJson, json } from '@/lib/api/body'
import { readAdminPayload } from '@/lib/api/admin-input'
import { getCurrentUser } from '@/lib/auth/session'
import { saveReview } from '@/server/content-service'
import type { SaveContentResponse } from '@/types/content'

const schema = z.object({
  slug: z.string().trim().max(180).optional().or(z.literal('')),
  title: z.string().trim().min(1, '标题不能为空').max(255),
  artist: z.string().trim().min(1, '艺人不能为空').max(128),
  albumTitle: z.string().trim().min(1, '专辑名不能为空').max(128),
  excerpt: z.string().trim().max(300).optional().or(z.literal('')),
  contentHtml: z.string().min(1, '正文不能为空').max(200_000),
  coverImage: z.string().trim().max(512).optional().or(z.literal('')),
  backgroundImage: z.string().trim().max(512).optional().or(z.literal('')),
  score: z.coerce.number().min(0, '评分不能小于 0').max(10, '评分不能大于 10'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  releaseDate: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, '日期格式应为 YYYY-MM-DD')
    .optional()
    .or(z.literal('')),
  label: z.string().trim().max(128).optional().or(z.literal('')),
  tracks: z.array(z.string().trim().min(1)).max(100).default([]),
  mvUrl: z.string().trim().max(512).optional().or(z.literal('')),
  genres: z.array(z.string().trim().min(1)).max(12).default([]),
})

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user || !['ADMIN', 'EDITOR'].includes(user.role)) {
    return errorJson('FORBIDDEN', '无权限', 403)
  }

  const payload = await readAdminPayload(request)
  if (!payload) return errorJson('BAD_REQUEST', '请求体格式错误', 400)

  const parsed = schema.safeParse({
    slug: payload.slug,
    title: payload.title || `${payload.artist} - ${payload.albumTitle}`,
    artist: payload.artist,
    albumTitle: payload.albumTitle,
    excerpt: payload.excerpt,
    contentHtml: payload.contentHtml,
    coverImage: payload.coverImage,
    backgroundImage: payload.backgroundImage,
    score: payload.score,
    status: payload.status || 'DRAFT',
    releaseDate: payload.releaseDate,
    label: payload.label,
    tracks: payload.tracks,
    mvUrl: payload.mvUrl,
    genres: payload.genres,
  })

  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      fields[key] = [...(fields[key] ?? []), issue.message]
    }
    return errorJson('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数错误', 400, fields)
  }

  try {
    const review = await saveReview(parsed.data, user.userId, payload.id)
    const response: SaveContentResponse = {
      ok: true,
      id: review.id,
      slug: review.slug,
      status: parsed.data.status,
      redirectTo: `/admin/reviews/${review.id}?saved=1`,
    }
    return json(response)
  } catch (error) {
    return errorJson(
      'SAVE_FAILED',
      error instanceof Error ? error.message : '保存失败',
      500,
    )
  }
}
