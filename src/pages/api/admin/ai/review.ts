import type { APIRoute } from 'astro'
import { z } from 'zod'

import { errorJson, json } from '@/lib/api/body'
import { getCurrentUser } from '@/lib/auth/session'
import { IntegrationError } from '@/lib/integrations/deepseek'
import { generateReviewDraft } from '@/lib/integrations/assist/review'

const schema = z.object({
  artist: z.string().trim().min(1, '请填写艺人'),
  albumTitle: z.string().trim().min(1, '请填写专辑名'),
  year: z.string().trim().regex(/^(19|20)\d{2}$/, '年份格式应为 4 位数字'),
})

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user || !['ADMIN', 'EDITOR'].includes(user.role)) {
    return errorJson('FORBIDDEN', '无权限', 403)
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    raw = null
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    return errorJson('BAD_REQUEST', parsed.error.issues[0]?.message ?? '参数错误', 400)
  }

  try {
    const draft = await generateReviewDraft(parsed.data)
    // Historical contract: the AI body lives in `description`; the form reads
    // `content`. Return BOTH so either side renders the draft.
    const withAlias = { ...draft, description: draft.description, content: draft.description }
    return json({ draft: withAlias })
  } catch (error) {
    if (error instanceof IntegrationError) {
      return errorJson(error.code, error.message, error.status)
    }
    return errorJson('AI_FAILED', error instanceof Error ? error.message : '生成失败', 500)
  }
}
