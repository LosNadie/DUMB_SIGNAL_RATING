import type { APIRoute } from 'astro'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { users } from '@/db/schema'
import { asString, errorJson, json, parseBody, safeNext } from '@/lib/api/body'
import { createSessionToken, setSessionCookie } from '@/lib/auth/session'
import { verifyPassword } from '@/lib/auth/password'
import type { AuthResponse } from '@/types/content'
import type { Role } from '@/types/auth'

const schema = z.object({
  username: z.string().trim().min(1, '请输入用户名').max(64),
  password: z.string().min(1, '请输入密码').max(128),
  next: z.string().optional(),
})

export const POST: APIRoute = async ({ request, cookies }) => {
  const { json: body, form } = await parseBody(request)

  const parsed = schema.safeParse({
    username: asString(body?.username),
    password: asString(body?.password),
    next: asString(body?.next) || asString(form?.get('next')) || undefined,
  })

  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      fields[key] = [...(fields[key] ?? []), issue.message]
    }
    return errorJson('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数错误', 400, fields)
  }

  const { username, password, next } = parsed.data

  const row = db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      avatar: users.avatar,
      passwordHash: users.passwordHash,
      role: users.role,
      status: users.status,
    })
    .from(users)
    .where(eq(users.username, username))
    .limit(1)
    .all()[0]

  if (!row || !(await verifyPassword(password, row.passwordHash))) {
    return errorJson('BAD_CREDENTIALS', '用户名或密码错误', 401)
  }
  if (row.status !== 'ENABLED') {
    return errorJson('ACCOUNT_DISABLED', '账号已被禁用，请联系管理员', 403)
  }

  const token = await createSessionToken({
    userId: row.id,
    username: row.username,
    role: row.role as Role,
  })
  setSessionCookie(cookies, token)

  const isEditor = row.role === 'ADMIN' || row.role === 'EDITOR'
  const redirectTo = safeNext(next, isEditor ? '/admin' : '/')

  const payload: AuthResponse = {
    ok: true,
    user: {
      userId: row.id,
      username: row.username,
      email: row.email,
      avatar: row.avatar,
      role: row.role as Role,
    },
    redirectTo,
  }
  return json(payload)
}
