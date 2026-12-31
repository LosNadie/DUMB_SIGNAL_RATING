import { and, desc, eq, exists, gte, isNotNull, lt, or, sql } from 'drizzle-orm'

import { db } from '@/db'
import { anime, animeGenres, genres } from '@/db/schema'
import { buildPaginated, type Paginated } from '@/lib/pagination'
import type { ListFilters } from '@/lib/search-params'
import type { AnimeCardItem, AnimeDetail } from '@/types/content'

import { containsIgnoreCase, genresOf, orderFor } from './shared'

/**
 * Anime reads on Drizzle + SQLite — same export surface as the old Prisma
 * module (`listAnime`, `listRelatedAnime`, `getAnimeBySlug`, `getAnimeById`,
 * `listAnimeSlugs`, `listAnimeYears`).
 */

const publishedAnime = eq(anime.status, 'PUBLISHED')

function animeGenreCondition(slug: string) {
  return exists(
    db
      .select({ one: sql`1` })
      .from(animeGenres)
      .innerJoin(genres, eq(genres.id, animeGenres.genreId))
      .where(and(eq(animeGenres.animeId, anime.id), eq(genres.slug, slug))),
  )
}

function animeWhere(filters: ListFilters) {
  const conditions = [publishedAnime]

  if (filters.q) {
    conditions.push(
      or(containsIgnoreCase(anime.title, filters.q), containsIgnoreCase(anime.studio, filters.q))!,
    )
  }
  if (filters.genre) {
    conditions.push(animeGenreCondition(filters.genre))
  }
  if (filters.year) {
    const year = Number(filters.year)
    conditions.push(
      gte(anime.releaseDate, new Date(Date.UTC(year, 0, 1))),
      lt(anime.releaseDate, new Date(Date.UTC(year + 1, 0, 1))),
    )
  }

  return and(...conditions)
}

function genresWith() {
  return {
    animeGenres: {
      with: { genre: true as const },
    },
    author: true as const,
  }
}

interface AnimeRow {
  id: number
  slug: string
  title: string
  excerpt: string | null
  coverImage: string | null
  backgroundImage: string | null
  score: number
  studio: string
  releaseDate: Date | null
  publishedAt: Date | null
  updatedAt: Date
  views: number
  contentHtml?: string
  animeGenres?: { genre: { name: string; slug: string } }[]
  author: { username: string }
}

function toCard(row: AnimeRow): AnimeCardItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    backgroundImage: row.backgroundImage,
    score: row.score,
    studio: row.studio,
    releaseDate: row.releaseDate,
    publishedAt: row.publishedAt,
    views: row.views,
    genres: genresOf(row.animeGenres),
    author: { username: row.author.username },
  }
}

function toDetail(row: AnimeRow): AnimeDetail {
  return {
    ...toCard(row),
    contentHtml: row.contentHtml ?? '',
    updatedAt: row.updatedAt,
  }
}

export async function listAnime(filters: ListFilters): Promise<Paginated<AnimeCardItem>> {
  const where = animeWhere(filters)

  const [rows, total] = await Promise.all([
    db.query.anime.findMany({
      where,
      orderBy: orderFor(filters, {
        score: anime.score,
        publishedAt: anime.publishedAt,
        id: anime.id,
      }),
      limit: filters.pageSize,
      offset: (filters.page - 1) * filters.pageSize,
      with: genresWith(),
    }),
    db.$count(anime, where),
  ])

  return buildPaginated(
    rows.map((row) => toCard(row as AnimeRow)),
    total,
    filters.page,
    filters.pageSize,
  )
}

export async function listRelatedAnime(excludeId: number, limit = 3): Promise<AnimeCardItem[]> {
  const rows = await db.query.anime.findMany({
    where: and(publishedAnime, sql`${anime.id} <> ${excludeId}`),
    orderBy: [desc(anime.score), desc(anime.publishedAt)],
    limit,
    with: genresWith(),
  })
  return rows.map((row) => toCard(row as AnimeRow))
}

export async function getAnimeBySlug(slug: string): Promise<AnimeDetail | null> {
  const row = await db.query.anime.findFirst({
    where: and(eq(anime.slug, slug), publishedAnime),
    with: genresWith(),
  })
  return row ? toDetail(row as AnimeRow) : null
}

export async function getAnimeById(id: number): Promise<AnimeDetail | null> {
  const row = await db.query.anime.findFirst({
    where: and(eq(anime.id, id), publishedAnime),
    with: genresWith(),
  })
  return row ? toDetail(row as AnimeRow) : null
}

/** Slug lookup by legacy numeric id — powers the old-URL 308 redirects. */
export async function getAnimeSlugById(id: number): Promise<string | null> {
  const row = db
    .select({ slug: anime.slug })
    .from(anime)
    .where(eq(anime.id, id))
    .limit(1)
    .all()[0]
  return row?.slug ?? null
}

export async function listAnimeSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db
    .select({ slug: anime.slug, updatedAt: anime.updatedAt })
    .from(anime)
    .where(publishedAnime)
    .orderBy(desc(anime.updatedAt))
    .all()
}

const YEAR_EXPR = sql`CAST(strftime('%Y', ${anime.releaseDate}, 'unixepoch') AS INTEGER)`

export async function listAnimeYears(): Promise<number[]> {
  const rows = await db
    .selectDistinct({ year: YEAR_EXPR })
    .from(anime)
    .where(and(publishedAnime, isNotNull(anime.releaseDate)))
    .orderBy(desc(YEAR_EXPR))
    .all()
  return rows.map((row) => Number(row.year)).filter((year) => Number.isFinite(year) && year > 0)
}
