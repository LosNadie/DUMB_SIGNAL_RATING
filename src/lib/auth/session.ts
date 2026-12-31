import type { AstroCookies } from 'astro'

import { eq } from 'drizzle-orm'

import { db } from '@/db'
import { users } from '@/db/schema'
import { isProduction } from '@/lib/env'
import type { Role, SessionUser } from '@/types/auth'

import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  isEditorRole,
  signSession,
  verifySession,
  type SessionPayload,
} from './jwt'

/**
 * Session helpers for Astro (replaces the Next.js `cookies()` implementation).
 *
 * `getCurrentUser(cookies)` verifies the JWT signature AND re-checks the
 * `users` row in SQLite, so a disabled or deleted account cannot keep using
 * an old token. API routes and the middleware call this on every request.
 */

export type { SessionPayload }

export async function getCurrentUser(cookies: AstroCookies): Promise<SessionUser | null> {
  const session = await verifySession(cookies.get(SESSION_COOKIE)?.value)
  if (!session) return null

  try {
    const rows = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        avatar: users.avatar,
        role: users.role,
        status: users.status,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1)

    const user = rows[0]
    if (!user || user.status !== 'ENABLED') return null

    return {
      userId: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      role: user.role as Role,
    }
  } catch {
    // Database unavailable — treat as unauthenticated instead of 500-ing pages.
    return null
  }
}

export function setSessionCookie(cookies: AstroCookies, token: string): void {
  cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: '/' })
}

/** Sign a session payload into a JWT (used by /api/auth/login + register). */
export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return signSession(payload)
}

export { isEditorRole, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS }
