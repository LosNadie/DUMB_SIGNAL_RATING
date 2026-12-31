import { defineMiddleware } from 'astro:middleware'

/**
 * Astro middleware entry (replaces the legacy Next.js `next/server` middleware,
 * which Astro tried to bundle and could not resolve).
 *
 * ROUND 2 / BACKEND (Glm) — implement the real gate here:
 *   1. read the `dumb_session` cookie, `verifySession()` (JWT HS256), then
 *      re-check the user row in SQLite (`status === 'ENABLED'`) and fill
 *      `locals.user` with the full `SessionUser`;
 *   2. redirect unauthenticated requests for `/admin/*` and `/profile`
 *      to `/login?next=<path+search>`;
 *   3. redirect non-editor sessions away from `/admin/*`.
 *
 * Round 1 (scaffold) intentionally keeps this pass-through so `astro build`
 * and `astro dev` work before the database layer exists.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = null
  return next()
})
