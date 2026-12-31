/**
 * Shared auth contracts. Client-safe: no database or Node imports, so both
 * Astro pages, React islands and API routes can import these types.
 */

export type Role = 'ADMIN' | 'EDITOR' | 'USER'

/** Back-compat alias (old name used by `lib/auth/jwt.ts`). */
export type SessionRole = Role

export type UserStatus = 'ENABLED' | 'DISABLED'

/** Payload signed into the session JWT (`dumb_session` cookie). */
export interface SessionPayload {
  userId: number
  username: string
  role: Role
}

/**
 * Verified session attached to `App.Locals.user` by `src/middleware.ts`
 * (signature check + DB status check). Also the shape returned by the auth
 * API and consumed by `UserMenu` / `SiteHeader`.
 */
export interface SessionUser {
  userId: number
  username: string
  email: string
  avatar: string | null
  role: Role
}

/** Legacy alias used by existing components (`CurrentUser`). */
export type CurrentUser = SessionUser
