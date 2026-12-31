import type { APIRoute } from 'astro'
import { z } from 'zod'

import { errorJson, json } from '@/lib/api/body'
import { getCurrentUser } from '@/lib/auth/session'
import { IntegrationError } from '@/lib/integrations/deepseek'
import { generateAnimeDraft } from '@/lib/integrations/assist/anime'

const schema = z.object({
  title: z.string().trim().min(1, '请填写作品名'),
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
    const draft = await generateAnimeDraft(parsed.data)
    return json({ draft: { ...draft, description: draft.content } })
  } catch (error) {
    if (error instanceof IntegrationError) {
      return errorJson(error.code, error.message, error.status)
    }
    return errorJson('AI_FAILED', error instanceof Error ? error.message : '生成失败', 500)
  }
}
