import { and, asc, desc, eq, exists, not, or, sql } from 'drizzle-orm'

import { db, type AppDatabase } from '@/db'
import { albumGenres, albums, animeGenres, anime, genres, movieGenres, movie, reviews } from '@/db/schema'
import { buildPaginated, type Paginated } from '@/lib/pagination'
import type { ListFilters } from '@/lib/search-params'
import type { GenreDto, ReviewCardItem, ReviewDetail } from '@/types/content'

import { containsIgnoreCase, genresOf, orderFor } from './shared'

/**
 * Review (music) reads on Drizzle + SQLite. Export names and signatures match
 * the old Prisma module 1:1 so the `.astro` pages need no changes, and the
 * return values satisfy the frozen `src/types/content.ts` contracts
 * (`score: number`, dates as `Date` objects).
 */

const publishedReview = eq(reviews.status, 'PUBLISHED')

function reviewGenreCondition(slug: string) {
  return exists(
    db
      .select({ one: sql`1` })
      .from(albumGenres)
      .innerJoin(genres, eq(genres.id, albumGenres.genreId))
      .where(and(eq(albumGenres.albumId, reviews.albumId), eq(genres.slug, slug))),
  )
}

function reviewTextCondition(q: string) {
  // The main query runs on `reviews` alone (no albums JOIN), so album/artist
  // matches must go through an EXISTS subquery — same pattern as the genre
  // filter below. Otherwise SQLite throws `no such column: reviews.artist`.
  return or(
    containsIgnoreCase(reviews.title, q),
    exists(
      db
        .select({ one: sql`1` })
        .from(albums)
        .where(
          and(
            eq(albums.id, reviews.albumId),
            or(containsIgnoreCase(albums.title, q), containsIgnoreCase(albums.artist, q)),
          ),
        ),
    ),
  )!
}

function reviewWhere(filters: ListFilters) {
  const conditions = [publishedReview]

  if (filters.q) {
    conditions.push(reviewTextCondition(filters.q))
  }
  if (filters.genre) {
    conditions.push(reviewGenreCondition(filters.genre))
  }

  return and(...conditions)
}

function albumWithGenres() {
  return {
    album: {
      with: {
        albumGenres: {
          with: { genre: true as const },
        },
      },
    },
    author: true as const,
  }
}

interface ReviewRow {
  id: number
  slug: string
  title: string
  excerpt: string | null
  coverImage: string | null
  score: number
  publishedAt: Date | null
  updatedAt: Date
  views: number
  contentHtml?: string
  tracks?: string[]
  mvUrl?: string | null
  backgroundImage?: string | null
  album: {
    id: number
    title: string
    artist: string
    coverImage: string | null
    releaseDate: Date | null
    label?: string | null
    description?: string | null
    albumGenres?: { genre: { name: string; slug: string } }[]
  }
  author: { username: string }
}

function albumSummary(row: ReviewRow['album']) {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    coverImage: row.coverImage,
    releaseDate: row.releaseDate,
    genres: genresOf(row.albumGenres),
  }
}

function toCard(row: ReviewRow): ReviewCardItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    tracks: row.tracks ?? [],
    coverImage: row.coverImage,
    score: row.score,
    publishedAt: row.publishedAt,
    views: row.views,
    album: albumSummary(row.album),
    author: { username: row.author.username },
  }
}

function toDetail(row: ReviewRow): ReviewDetail {
  return {
    ...toCard(row),
    contentHtml: row.contentHtml ?? '',
    tracks: row.tracks ?? [],
    mvUrl: row.mvUrl ?? null,
    backgroundImage: row.backgroundImage ?? null,
    updatedAt: row.updatedAt,
    album: {
      ...albumSummary(row.album),
      label: row.album.label ?? null,
      description: row.album.description ?? null,
    },
  }
}

export async function listReviews(
  filters: ListFilters,
  database: AppDatabase = db,
): Promise<Paginated<ReviewCardItem>> {
  const where = reviewWhere(filters)

  const [rows, total] = await Promise.all([
    database.query.reviews.findMany({
      where,
      orderBy: orderFor(filters, {
        score: reviews.score,
        publishedAt: reviews.publishedAt,
        id: reviews.id,
      }),
      limit: filters.pageSize,
      offset: (filters.page - 1) * filters.pageSize,
      with: albumWithGenres(),
    }),
    database.$count(reviews, where),
  ])

  return buildPaginated(
    rows.map((row) => toCard(row as ReviewRow)),
    total,
    filters.page,
    filters.pageSize,
  )
}

export async function listRelatedReviews(excludeId: number, limit = 3): Promise<ReviewCardItem[]> {
  const rows = await db.query.reviews.findMany({
    where: and(publishedReview, not(eq(reviews.id, excludeId))),
    orderBy: [desc(reviews.score), desc(reviews.publishedAt)],
    limit,
    with: albumWithGenres(),
  })
  return rows.map((row) => toCard(row as ReviewRow))
}

export async function getReviewBySlug(slug: string): Promise<ReviewDetail | null> {
  const row = await db.query.reviews.findFirst({
    where: and(eq(reviews.slug, slug), publishedReview),
    with: albumWithGenres(),
  })
  return row ? toDetail(row as ReviewRow) : null
}

export async function getReviewById(id: number): Promise<ReviewDetail | null> {
  const row = await db.query.reviews.findFirst({
    where: and(eq(reviews.id, id), publishedReview),
    with: albumWithGenres(),
  })
  return row ? toDetail(row as ReviewRow) : null
}

/** Slug lookup by legacy numeric id — powers the old-URL 308 redirects. */
export async function getReviewSlugById(id: number): Promise<string | null> {
  const row = db
    .select({ slug: reviews.slug })
    .from(reviews)
    .where(eq(reviews.id, id))
    .limit(1)
    .all()[0]
  return row?.slug ?? null
}

export async function listReviewSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db
    .select({ slug: reviews.slug, updatedAt: reviews.updatedAt })
    .from(reviews)
    .where(publishedReview)
    .orderBy(desc(reviews.updatedAt))
    .all()
}

// ---------------------------------------------------------------------------
// genres used by published reviews (filter chips on /music)
// ---------------------------------------------------------------------------

export type GenreForType = 'music' | 'anime' | 'movie'

export async function listGenresForType(type: GenreForType): Promise<GenreDto[]> {
  const rows =
    type === 'music'
      ? await db
          .selectDistinct({ name: genres.name, slug: genres.slug })
          .from(genres)
          .innerJoin(albumGenres, eq(albumGenres.genreId, genres.id))
          .innerJoin(albums, eq(albums.id, albumGenres.albumId))
          .innerJoin(reviews, eq(reviews.albumId, albums.id))
          .where(publishedReview)
          .orderBy(asc(genres.name))
          .all()
      : type === 'anime'
        ? await db
            .selectDistinct({ name: genres.name, slug: genres.slug })
            .from(genres)
            .innerJoin(animeGenres, eq(animeGenres.genreId, genres.id))
            .innerJoin(anime, eq(anime.id, animeGenres.animeId))
            .where(eq(anime.status, 'PUBLISHED'))
            .orderBy(asc(genres.name))
            .all()
        : await db
            .selectDistinct({ name: genres.name, slug: genres.slug })
            .from(genres)
            .innerJoin(movieGenres, eq(movieGenres.genreId, genres.id))
            .innerJoin(movie, eq(movie.id, movieGenres.movieId))
            .where(eq(movie.status, 'PUBLISHED'))
            .orderBy(asc(genres.name))
            .all()

  return rows.map((row) => ({ name: row.name, slug: row.slug }))
}
