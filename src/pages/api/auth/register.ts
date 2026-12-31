import type { APIRoute } from 'astro'
import { eq, or } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { users } from '@/db/schema'
import { asString, errorJson, json, parseBody } from '@/lib/api/body'
import { createSessionToken, setSessionCookie } from '@/lib/auth/session'
import { hashPassword } from '@/lib/auth/password'
import type { AuthResponse } from '@/types/content'
import type { Role } from '@/types/auth'

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, '用户名至少 3 个字符')
    .max(32, '用户名最多 32 个字符')
    .regex(/^[\w一-龥.-]+$/, '用户名只能包含字母、数字、下划线、点、横线或中文'),
  email: z.string().trim().email('请输入有效的邮箱地址').max(128),
  password: z.string().min(8, '密码至少 8 位').max(128),
})

export const POST: APIRoute = async ({ request, cookies }) => {
  const { json: body, form } = await parseBody(request)

  const parsed = schema.safeParse({
    username: asString(body?.username) || asString(form?.get('username')),
    email: asString(body?.email) || asString(form?.get('email')),
    password: asString(body?.password) || asString(form?.get('password')),
  })

  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      fields[key] = [...(fields[key] ?? []), issue.message]
    }
    return errorJson('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数错误', 400, fields)
  }

  const { username, email, password } = parsed.data

  const existing = db
    .select({ username: users.username, email: users.email })
    .from(users)
    .where(or(eq(users.username, username), eq(users.email, email)))
    .limit(1)
    .all()[0]

  if (existing) {
    return existing.username === username
      ? errorJson('USERNAME_TAKEN', '该用户名已被使用', 409, { username: ['该用户名已被使用'] })
      : errorJson('EMAIL_TAKEN', '该邮箱已被注册', 409, { email: ['该邮箱已被注册'] })
  }

  const passwordHash = await hashPassword(password)
  const inserted = db
    .insert(users)
    .values({ username, email, passwordHash, role: 'USER', status: 'ENABLED', updatedAt: new Date() })
    .returning({ id: users.id, username: users.username, email: users.email, avatar: users.avatar, role: users.role })
    .all()[0]

  const token = await createSessionToken({
    userId: inserted.id,
    username: inserted.username,
    role: inserted.role as Role,
  })
  setSessionCookie(cookies, token)

  const payload: AuthResponse = {
    ok: true,
    user: {
      userId: inserted.id,
      username: inserted.username,
      email: inserted.email,
      avatar: inserted.avatar,
      role: inserted.role as Role,
    },
    redirectTo: '/',
  }
  return json(payload)
}
