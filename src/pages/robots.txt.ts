import type { APIRoute } from 'astro'

import { siteUrl } from '@/lib/env'

/** Same rules as the old `app/robots.ts`. */
export const GET: APIRoute = async () => {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api
Disallow: /profile
Disallow: /login
Disallow: /search
Disallow: /uploads/

Sitemap: ${siteUrl}/sitemap.xml
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
