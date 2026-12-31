import { and, asc, desc, eq, exists, isNotNull, or, sql } from 'drizzle-orm'

import { db } from '@/db'
import { genres, movie, movieGenres } from '@/db/schema'
import { buildPaginated, type Paginated } from '@/lib/pagination'
import type { ListFilters } from '@/lib/search-params'
import type { MovieCardItem, MovieDetail } from '@/types/content'

import { containsIgnoreCase, genresOf, orderFor } from './shared'

/**
 * Movie reads on Drizzle + SQLite — same export surface as the old Prisma
 * module (`listMovies`, `listRelatedMovies`, `getMovieBySlug`, `getMovieById`,
 * `listMovieSlugs`, `listMovieRegions`).
 */

const publishedMovie = eq(movie.status, 'PUBLISHED')

function movieGenreCondition(slug: string) {
  return exists(
    db
      .select({ one: sql`1` })
      .from(movieGenres)
      .innerJoin(genres, eq(genres.id, movieGenres.genreId))
      .where(and(eq(movieGenres.movieId, movie.id), eq(genres.slug, slug))),
  )
}

function movieWhere(filters: ListFilters) {
  const conditions = [publishedMovie]

  if (filters.q) {
    // The old `actors: { has: q }` becomes a LIKE over the JSON text — close
    // enough for the small actor arrays and matches the demo behaviour.
    conditions.push(
      or(
        containsIgnoreCase(movie.title, filters.q),
        containsIgnoreCase(movie.director, filters.q),
        containsIgnoreCase(movie.actors, filters.q),
      )!,
    )
  }
  if (filters.genre) {
    conditions.push(movieGenreCondition(filters.genre))
  }
  if (filters.region) {
    conditions.push(eq(movie.region, filters.region))
  }

  return and(...conditions)
}

function genresWith() {
  return {
    movieGenres: {
      with: { genre: true as const },
    },
    author: true as const,
  }
}

interface MovieRow {
  id: number
  slug: string
  title: string
  excerpt: string | null
  coverImage: string | null
  backgroundImage: string | null
  score: number
  director: string
  actors: string[]
  region: string | null
  releaseDate: Date | null
  publishedAt: Date | null
  updatedAt: Date
  views: number
  contentHtml?: string
  movieGenres?: { genre: { name: string; slug: string } }[]
  author: { username: string }
}

function toCard(row: MovieRow): MovieCardItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    backgroundImage: row.backgroundImage,
    score: row.score,
    director: row.director,
    actors: row.actors,
    region: row.region,
    releaseDate: row.releaseDate,
    publishedAt: row.publishedAt,
    views: row.views,
    genres: genresOf(row.movieGenres),
    author: { username: row.author.username },
  }
}

function toDetail(row: MovieRow): MovieDetail {
  return {
    ...toCard(row),
    contentHtml: row.contentHtml ?? '',
    updatedAt: row.updatedAt,
  }
}

export async function listMovies(filters: ListFilters): Promise<Paginated<MovieCardItem>> {
  const where = movieWhere(filters)

  const [rows, total] = await Promise.all([
    db.query.movie.findMany({
      where,
      orderBy: orderFor(filters, {
        score: movie.score,
        publishedAt: movie.publishedAt,
        id: movie.id,
      }),
      limit: filters.pageSize,
      offset: (filters.page - 1) * filters.pageSize,
      with: genresWith(),
    }),
    db.$count(movie, where),
  ])

  return buildPaginated(
    rows.map((row) => toCard(row as MovieRow)),
    total,
    filters.page,
    filters.pageSize,
  )
}

export async function listRelatedMovies(excludeId: number, limit = 3): Promise<MovieCardItem[]> {
  const rows = await db.query.movie.findMany({
    where: and(publishedMovie, sql`${movie.id} <> ${excludeId}`),
    orderBy: [desc(movie.score), desc(movie.publishedAt)],
    limit,
    with: genresWith(),
  })
  return rows.map((row) => toCard(row as MovieRow))
}

export async function getMovieBySlug(slug: string): Promise<MovieDetail | null> {
  const row = await db.query.movie.findFirst({
    where: and(eq(movie.slug, slug), publishedMovie),
    with: genresWith(),
  })
  return row ? toDetail(row as MovieRow) : null
}

export async function getMovieById(id: number): Promise<MovieDetail | null> {
  const row = await db.query.movie.findFirst({
    where: and(eq(movie.id, id), publishedMovie),
    with: genresWith(),
  })
  return row ? toDetail(row as MovieRow) : null
}

/** Slug lookup by legacy numeric id — powers the old-URL 308 redirects. */
export async function getMovieSlugById(id: number): Promise<string | null> {
  const row = db
    .select({ slug: movie.slug })
    .from(movie)
    .where(eq(movie.id, id))
    .limit(1)
    .all()[0]
  return row?.slug ?? null
}

export async function listMovieSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db
    .select({ slug: movie.slug, updatedAt: movie.updatedAt })
    .from(movie)
    .where(publishedMovie)
    .orderBy(desc(movie.updatedAt))
    .all()
}

export async function listMovieRegions(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ region: movie.region })
    .from(movie)
    .where(and(publishedMovie, isNotNull(movie.region)))
    .orderBy(asc(movie.region))
    .all()
  return rows
    .map((row) => row.region)
    .filter((region): region is string => Boolean(region))
}
