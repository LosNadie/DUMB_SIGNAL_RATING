/**
 * SEO metadata builder — framework-agnostic (no `next` / `astro` imports).
 *
 * Astro pages call `buildPageMeta(...)` in their frontmatter and render the
 * returned `PageMeta` into `<title>`, `<meta>`, `<link rel="canonical">` and
 * Open Graph / Twitter tags.
 */

import { siteUrl } from '@/lib/env'
import { FALLBACK_COVER, absoluteUrl, resolveImageUrl } from '@/lib/images'

export const SITE_NAME = 'DUMB SIGNAL'
export const SITE_TAGLINE = '私人影音档案馆 · 专辑、动漫与电影'
/** Full default document title, e.g. `DUMB SIGNAL — 私人影音档案馆 · 专辑、动漫与电影`. */
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`
export const SITE_DESCRIPTION =
  'DUMB SIGNAL 是一个克制、隽永的个人影音档案馆：收藏反复回听的专辑、动漫与电影，留下真诚的评分与注记。'
/** Default social preview image (`public/og-default.svg`). */
export const DEFAULT_OG_IMAGE = FALLBACK_COVER
export const DEFAULT_KEYWORDS: readonly string[] = [
  '个人网站',
  '乐评',
  '专辑收藏',
  '动漫',
  '电影',
  '评分',
  'DUMB SIGNAL',
]

export interface PageMetaInput {
  /** Page title without the site suffix (`contentTitle(album, artist)` etc.). */
  title: string
  description?: string | null
  /** Site-relative path (`/music/xxx`) or absolute URL; used for canonical + og:url. */
  path: string
  image?: string | null
  type?: 'website' | 'article'
  publishedTime?: Date | string | null
  modifiedTime?: Date | string | null
  noindex?: boolean
  nofollow?: boolean
  keywords?: readonly string[] | string[]
  /** Origin override; defaults to `siteUrl` from `@/lib/env`. */
  siteUrl?: string
}

export interface PageMeta {
  /** Raw page title (for `og:title` / `twitter:title`). */
  title: string
  /** Complete `<title>` text: `title — DUMB SIGNAL`. */
  documentTitle: string
  description: string
  /** Absolute canonical URL. */
  canonical: string
  /** Content of `<meta name="robots">`, e.g. `index, follow`. */
  robots: string
  noindex: boolean
  nofollow: boolean
  ogType: 'website' | 'article'
  /** Absolute OG/Twitter image URL. */
  ogImage: string
  siteName: string
  locale: string
  /** ISO-8601 timestamps, omitted when not supplied. */
  publishedTime?: string
  modifiedTime?: string
  keywords: string[]
}

function toIso(value: Date | string | null | undefined): string | undefined {
  if (!value) return undefined
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value.toISOString()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

export function buildPageMeta({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
  nofollow = false,
  keywords,
  siteUrl: baseOverride,
}: PageMetaInput): PageMeta {
  const base = baseOverride ?? siteUrl
  const canonical = absoluteUrl(path, base)
  const ogImage = absoluteUrl(resolveImageUrl(image), base)
  const desc = description?.trim() || SITE_DESCRIPTION
  const published = toIso(publishedTime)
  const modified = toIso(modifiedTime)

  return {
    title,
    documentTitle: `${title} — ${SITE_NAME}`,
    description: desc,
    canonical,
    robots: `${noindex ? 'noindex' : 'index'}, ${nofollow ? 'nofollow' : 'follow'}`,
    noindex,
    nofollow,
    ogType: type,
    ogImage,
    siteName: SITE_NAME,
    locale: 'zh_CN',
    ...(published ? { publishedTime: published } : {}),
    ...(modified ? { modifiedTime: modified } : {}),
    keywords: keywords ? [...keywords] : [],
  }
}

/** Title used for detail pages — `primary - secondary`. */
export function contentTitle(primary: string, secondary?: string | null): string {
  return secondary ? `${primary} - ${secondary}` : primary
}
