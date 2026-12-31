import type { APIRoute } from 'astro'

import { errorJson, json } from '@/lib/api/body'
import { getCurrentUser } from '@/lib/auth/session'
import { deleteReview } from '@/server/content-service'
import type { DeleteResponse } from '@/types/content'

export const DELETE: APIRoute = async ({ params, cookies, locals }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user || !['ADMIN', 'EDITOR'].includes(user.role)) {
    return errorJson('FORBIDDEN', '无权限', 403)
  }

  const id = Number(params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return errorJson('BAD_REQUEST', '无效的 id', 400)
  }

  try {
    await deleteReview(id)
    const response: DeleteResponse = { ok: true }
    return json(response)
  } catch (error) {
    return errorJson('DELETE_FAILED', error instanceof Error ? error.message : '删除失败', 500)
  }
}
