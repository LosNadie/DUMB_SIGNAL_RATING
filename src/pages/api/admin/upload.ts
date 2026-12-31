import type { APIRoute } from 'astro'

import { errorJson, json } from '@/lib/api/body'
import { getCurrentUser } from '@/lib/auth/session'
import { env } from '@/lib/env'
import { saveUploadedImage } from '@/lib/uploads'
import type { UploadResponse } from '@/types/content'

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const user = locals.user ?? (await getCurrentUser(cookies))
  if (!user || !['ADMIN', 'EDITOR'].includes(user.role)) {
    return errorJson('FORBIDDEN', '无权限上传', 403)
  }

  let formData: FormData | null = null
  try {
    formData = await request.formData()
  } catch {
    formData = null
  }
  const file = formData?.get('file')

  if (!(file instanceof File)) {
    return errorJson('BAD_REQUEST', '缺少文件', 400)
  }
  if (file.size > env.MAX_UPLOAD_BYTES) {
    return errorJson(
      'PAYLOAD_TOO_LARGE',
      `图片不能超过 ${Math.round(env.MAX_UPLOAD_BYTES / 1024 / 1024)}MB`,
      413,
    )
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await saveUploadedImage(buffer, file.type)
    const response: UploadResponse = { url }
    return json(response)
  } catch (error) {
    return errorJson(
      'UPLOAD_FAILED',
      error instanceof Error ? error.message : '上传失败',
      400,
    )
  }
}
