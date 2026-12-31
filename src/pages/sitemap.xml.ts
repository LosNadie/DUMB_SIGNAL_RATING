import type { APIRoute } from 'astro'

import { listAnimeSlugs } from '@/lib/data/anime'
import { listMovieSlugs } from '@/lib/data/movies'
import { listReviewSlugs } from '@/lib/data/reviews'
import { siteUrl } from '@/lib/env'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function iso(date: Date): string {
  return date.toISOString()
}

/** Full sitemap — same routes/URLs as the old `app/sitemap.ts`. */
export const GET: APIRoute = async () => {
  const [reviewSlugs, animeSlugs, movieSlugs] = await Promise.all([
    listReviewSlugs(),
    listAnimeSlugs(),
    listMovieSlugs(),
  ])

  const staticRoutes = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: '1' },
    { url: `${siteUrl}/music`, changeFrequency: 'daily', priority: '0.9' },
    { url: `${siteUrl}/anime`, changeFrequency: 'daily', priority: '0.9' },
    { url: `${siteUrl}/movie`, changeFrequency: 'daily', priority: '0.9' },
    { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: '0.3' },
  ]

  const contentRoutes = [
    ...reviewSlugs.map((entry) => ({
      url: `${siteUrl}/music/${encodeURIComponent(entry.slug)}`,
      lastModified: entry.updatedAt,
    })),
    ...animeSlugs.map((entry) => ({
      url: `${siteUrl}/anime/${encodeURIComponent(entry.slug)}`,
      lastModified: entry.updatedAt,
    })),
    ...movieSlugs.map((entry) => ({
      url: `${siteUrl}/movie/${encodeURIComponent(entry.slug)}`,
      lastModified: entry.updatedAt,
    })),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticRoutes
  .map(
    (route) =>
      `  <url><loc>${escapeXml(route.url)}</loc><changefreq>${route.changeFrequency}</changefreq><priority>${route.priority}</priority></url>`,
  )
  .join('\n')}
${contentRoutes
  .map(
    (route) =>
      `  <url><loc>${escapeXml(route.url)}</loc><lastmod>${iso(route.lastModified)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
  )
  .join('\n')}
</urlset>
`

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
