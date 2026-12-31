import { defineMiddleware } from 'astro:middleware'

import { getCurrentUser } from '@/lib/auth/session'
import { isEditorRole } from '@/lib/auth/jwt'

/**
 * Auth gate + security headers (replaces the Next.js middleware).
 *
 *  1. resolves the session cookie (JWT signature + SQLite status check) and
 *     injects `locals.user`;
 *  2. protects `/admin` and `/admin/*` — anonymous visitors get a 307 to
 *     `/login?next=<path+search>`, non-editor sessions get sent back to `/`;
 *  3. protects `/profile` the same way;
 *  4. attaches the site-wide security headers to every response.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = await getCurrentUser(context.cookies)

  const { pathname, search } = context.url
  const user = context.locals.user

  const isAdminArea = pathname === '/admin' || pathname.startsWith('/admin/')
  const isProfile = pathname === '/profile'

  if (isAdminArea || isProfile) {
    if (!user) {
      const next_ = encodeURIComponent(`${pathname}${search}`)
      return new Response(null, {
        status: 307,
        headers: { Location: `/login?next=${next_}` },
      })
    }
    if (isAdminArea && !isEditorRole(user.role)) {
      return new Response(null, { status: 307, headers: { Location: '/' } })
    }
  }

  const response = await next()

  if (response) {
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  }

  return response
})
