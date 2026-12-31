import { and, desc, eq, ne, or, sql } from 'drizzle-orm'

import { db, sqlite } from '@/db'
import {
  albumGenres,
  albums,
  anime,
  animeGenres,
  comments,
  genres,
  movie,
  movieGenres,
  reviews,
  users,
} from '@/db/schema'
import { buildExcerpt, stripHtml } from '@/lib/legacy-content'
import { sanitizeForStorage } from '@/lib/sanitize'
import { slugify, uniqueSlug } from '@/lib/slug'
import type { AnimeFormInput, MovieFormInput, ReviewFormInput } from '@/lib/validation/content'
import { emptyToUndefined, parseDateField } from '@/lib/validation/content'
import type {
  AdminAnimeEditable,
  AdminAnimeRow,
  AdminMovieEditable,
  AdminMovieRow,
  AdminReviewEditable,
  AdminReviewRow,
  ContentStatus,
  GenreDto,
} from '@/types/content'
import type { Role } from '@/types/auth'

/**
 * Admin write/read service on Drizzle + SQLite. Export names and signatures
 * match the old Prisma module; the former Next.js cache invalidation
 * (`revalidateTag` / `revalidatePath`) is gone because Astro renders on
 * demand and has no tag cache to invalidate.
 */

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/** Find-or-create a genre by slug (then by name, matching the old upsert). */
function connectGenreId(name: string): number {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('风格名不能为空')
  const slug = slugify(trimmed) || `genre-${Buffer.from(trimmed).toString('hex').slice(0, 20)}`

  const bySlug = db
    .select({ id: genres.id })
    .from(genres)
    .where(eq(genres.slug, slug))
    .limit(1)
    .all()[0]
  if (bySlug) return bySlug.id

  const byName = db
    .select({ id: genres.id })
    .from(genres)
    .where(eq(genres.name, trimmed))
    .limit(1)
    .all()[0]
  if (byName) return byName.id

  return db
    .insert(genres)
    .values({ name: trimmed, slug })
    .returning({ id: genres.id })
    .all()[0].id
}

function connectGenreIds(names: string[]): number[] {
  const seen = new Set<number>()
  const ids: number[] = []
  for (const raw of names) {
    const id = connectGenreId(raw)
    if (!seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  return ids
}

/** Replace the genre links of a row (Prisma `genres: { set: [...] }`). */
function setGenres(
  junction: 'albumGenres' | 'animeGenres' | 'movieGenres',
  rowId: number,
  genreIds: number[],
): void {
  if (junction === 'albumGenres') {
    db.delete(albumGenres).where(eq(albumGenres.albumId, rowId)).run()
    for (const genreId of genreIds) {
      db.insert(albumGenres).values({ albumId: rowId, genreId }).onConflictDoNothing().run()
    }
  } else if (junction === 'animeGenres') {
    db.delete(animeGenres).where(eq(animeGenres.animeId, rowId)).run()
    for (const genreId of genreIds) {
      db.insert(animeGenres).values({ animeId: rowId, genreId }).onConflictDoNothing().run()
    }
  } else {
    db.delete(movieGenres).where(eq(movieGenres.movieId, rowId)).run()
    for (const genreId of genreIds) {
      db.insert(movieGenres).values({ movieId: rowId, genreId }).onConflictDoNothing().run()
    }
  }
}

function takenSlugs(table: 'reviews' | 'anime' | 'movie', excludeId?: number): Set<string> {
  const slugColumn = table === 'reviews' ? reviews.slug : table === 'anime' ? anime.slug : movie.slug
  const idColumn = table === 'reviews' ? reviews.id : table === 'anime' ? anime.id : movie.id

  const base = db.select({ slug: slugColumn }).from(table === 'reviews' ? reviews : table === 'anime' ? anime : movie)
  const rows = (excludeId ? base.where(ne(idColumn, excludeId)) : base).all()
  return new Set(rows.map((row) => row.slug))
}

function resolveSlug(input: {
  provided?: string
  fallback: string
  taken: Set<string>
  existingSlug?: string
}): string {
  const provided = input.provided?.trim()
  if (provided) {
    // Keep an explicit slug if the editor set one; make it unique.
    if (input.existingSlug === provided) return provided
    return uniqueSlug(provided, input.taken)
  }
  if (input.existingSlug) return input.existingSlug
  return uniqueSlug(input.fallback, input.taken)
}

function publishedAtFor(status: ContentStatus): Date | null {
  return status === 'PUBLISHED' ? new Date() : null
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export async function saveReview(input: ReviewFormInput, authorId: number, id?: number) {
  const existing = id
    ? db
        .select({ id: reviews.id, slug: reviews.slug, albumId: reviews.albumId })
        .from(reviews)
        .where(eq(reviews.id, id))
        .limit(1)
        .all()[0]
    : undefined

  const taken = takenSlugs('reviews', id)
  const slug = resolveSlug({
    provided: input.slug,
    fallback: `${input.artist} ${input.albumTitle}`,
    taken,
    existingSlug: existing?.slug,
  })

  const contentHtml = sanitizeForStorage(input.contentHtml)
  const excerpt = (emptyToUndefined(input.excerpt) ?? buildExcerpt(contentHtml)).slice(0, 300)
  const genreIds = connectGenreIds(input.genres)
  const releaseDate = parseDateField(input.releaseDate)
  const publishedAt = publishedAtFor(input.status)
  const now = new Date()

  const result = sqlite.transaction(() => {
    // Upsert album by (artist, title) — the unique key of the albums table.
    let albumId: number
    const existingAlbum = db
      .select({ id: albums.id })
      .from(albums)
      .where(and(eq(albums.artist, input.artist), eq(albums.title, input.albumTitle)))
      .limit(1)
      .all()[0]

    if (existingAlbum) {
      albumId = existingAlbum.id
      db.update(albums)
        .set({
          ...(releaseDate ? { releaseDate } : {}),
          ...(emptyToUndefined(input.label) ? { label: emptyToUndefined(input.label)! } : {}),
          ...(emptyToUndefined(input.coverImage) ? { coverImage: emptyToUndefined(input.coverImage)! } : {}),
          updatedAt: now,
        })
        .where(eq(albums.id, albumId))
        .run()
    } else {
      albumId = db
        .insert(albums)
        .values({
          artist: input.artist,
          title: input.albumTitle,
          releaseDate,
          label: emptyToUndefined(input.label) ?? null,
          coverImage: emptyToUndefined(input.coverImage) ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: albums.id })
        .all()[0].id
    }
    setGenres('albumGenres', albumId, genreIds)

    const data = {
      slug,
      albumId,
      authorId,
      title: `${input.artist} - ${input.albumTitle}`,
      excerpt,
      contentHtml,
      coverImage: emptyToUndefined(input.coverImage) ?? null,
      tracks: input.tracks,
      mvUrl: emptyToUndefined(input.mvUrl) ?? null,
      backgroundImage: emptyToUndefined(input.backgroundImage) ?? null,
      score: input.score,
      status: input.status,
      publishedAt,
      updatedAt: now,
    }

    if (id) {
      db.update(reviews).set(data).where(eq(reviews.id, id)).run()
      return { id, slug }
    }
    const inserted = db
      .insert(reviews)
      .values(data)
      .returning({ id: reviews.id, slug: reviews.slug })
      .all()[0]
    return inserted
  })

  return result()
}

export async function deleteReview(id: number) {
  db.delete(reviews).where(eq(reviews.id, id)).run()
}

// ---------------------------------------------------------------------------
// Anime
// ---------------------------------------------------------------------------

export async function saveAnime(input: AnimeFormInput, authorId: number, id?: number) {
  const existing = id
    ? db
        .select({ id: anime.id, slug: anime.slug })
        .from(anime)
        .where(eq(anime.id, id))
        .limit(1)
        .all()[0]
    : undefined

  const taken = takenSlugs('anime', id)
  const slug = resolveSlug({
    provided: input.slug,
    fallback: input.title,
    taken,
    existingSlug: existing?.slug,
  })

  const contentHtml = sanitizeForStorage(input.contentHtml)
  const excerpt = (emptyToUndefined(input.excerpt) ?? buildExcerpt(contentHtml)).slice(0, 300)
  const genreIds = connectGenreIds(input.genres)
  const publishedAt = publishedAtFor(input.status)
  const now = new Date()

  const data = {
    slug,
    authorId,
    title: input.title,
    excerpt,
    contentHtml,
    coverImage: emptyToUndefined(input.coverImage) ?? null,
    backgroundImage: emptyToUndefined(input.backgroundImage) ?? null,
    score: input.score,
    studio: input.studio,
    releaseDate: parseDateField(input.releaseDate),
    status: input.status,
    publishedAt,
    updatedAt: now,
  }

  const runTx = sqlite.transaction(() => {
    if (id) {
      db.update(anime).set(data).where(eq(anime.id, id)).run()
      setGenres('animeGenres', id, genreIds)
      return { id, slug }
    }
    const inserted = db
      .insert(anime)
      .values(data)
      .returning({ id: anime.id, slug: anime.slug })
      .all()[0]
    setGenres('animeGenres', inserted.id, genreIds)
    return inserted
  })
  return runTx()
}

export async function deleteAnime(id: number) {
  db.delete(anime).where(eq(anime.id, id)).run()
}

// ---------------------------------------------------------------------------
// Movies
// ---------------------------------------------------------------------------

export async function saveMovie(input: MovieFormInput, authorId: number, id?: number) {
  const existing = id
    ? db
        .select({ id: movie.id, slug: movie.slug })
        .from(movie)
        .where(eq(movie.id, id))
        .limit(1)
        .all()[0]
    : undefined

  const taken = takenSlugs('movie', id)
  const slug = resolveSlug({
    provided: input.slug,
    fallback: input.title,
    taken,
    existingSlug: existing?.slug,
  })

  const contentHtml = sanitizeForStorage(input.contentHtml)
  const excerpt = (emptyToUndefined(input.excerpt) ?? buildExcerpt(contentHtml)).slice(0, 300)
  const genreIds = connectGenreIds(input.genres)
  const publishedAt = publishedAtFor(input.status)
  const now = new Date()

  const data = {
    slug,
    authorId,
    title: input.title,
    excerpt,
    contentHtml,
    coverImage: emptyToUndefined(input.coverImage) ?? null,
    backgroundImage: emptyToUndefined(input.backgroundImage) ?? null,
    score: input.score,
    director: input.director,
    actors: input.actors,
    region: emptyToUndefined(input.region) ?? null,
    releaseDate: parseDateField(input.releaseDate),
    status: input.status,
    publishedAt,
    updatedAt: now,
  }

  const runTx = sqlite.transaction(() => {
    if (id) {
      db.update(movie).set(data).where(eq(movie.id, id)).run()
      setGenres('movieGenres', id, genreIds)
      return { id, slug }
    }
    const inserted = db
      .insert(movie)
      .values(data)
      .returning({ id: movie.id, slug: movie.slug })
      .all()[0]
    setGenres('movieGenres', inserted.id, genreIds)
    return inserted
  })
  return runTx()
}

export async function deleteMovie(id: number) {
  db.delete(movie).where(eq(movie.id, id)).run()
}

// ---------------------------------------------------------------------------
// Admin list helpers
// ---------------------------------------------------------------------------

export async function listAdminReviews(keyword?: string): Promise<AdminReviewRow[]> {
  const q = keyword?.trim()
  const where = q
    ? and(
        or(
          sql`lower(${reviews.title}) LIKE ${`%${q.toLowerCase()}%`}`,
          sql`lower(${albums.title}) LIKE ${`%${q.toLowerCase()}%`}`,
          sql`lower(${albums.artist}) LIKE ${`%${q.toLowerCase()}%`}`,
        ),
      )
    : undefined

  const base = db
    .select({
      id: reviews.id,
      slug: reviews.slug,
      title: reviews.title,
      status: reviews.status,
      score: reviews.score,
      coverImage: reviews.coverImage,
      publishedAt: reviews.publishedAt,
      updatedAt: reviews.updatedAt,
      album: {
        title: albums.title,
        artist: albums.artist,
        coverImage: albums.coverImage,
      },
    })
    .from(reviews)
    .innerJoin(albums, eq(albums.id, reviews.albumId))

  const rows = await (where ? base.where(where) : base)
    .orderBy(desc(reviews.id))
    .limit(200)
    .all()

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status as ContentStatus,
    score: row.score,
    coverImage: row.coverImage,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    album: {
      title: row.album.title,
      artist: row.album.artist,
      coverImage: row.album.coverImage,
    },
  }))
}

export async function listAdminAnime(keyword?: string): Promise<AdminAnimeRow[]> {
  const q = keyword?.trim()
  const where = q
    ? or(
        sql`lower(${anime.title}) LIKE ${`%${q.toLowerCase()}%`}`,
        sql`lower(${anime.studio}) LIKE ${`%${q.toLowerCase()}%`}`,
      )
    : undefined

  const base = db
    .select({
      id: anime.id,
      slug: anime.slug,
      title: anime.title,
      status: anime.status,
      score: anime.score,
      coverImage: anime.coverImage,
      publishedAt: anime.publishedAt,
      updatedAt: anime.updatedAt,
      studio: anime.studio,
    })
    .from(anime)

  const rows = await (where ? base.where(where) : base).orderBy(desc(anime.id)).limit(200).all()

  return rows.map((row) => ({ ...row, status: row.status as ContentStatus }))
}

export async function listAdminMovies(keyword?: string): Promise<AdminMovieRow[]> {
  const q = keyword?.trim()
  const where = q
    ? or(
        sql`lower(${movie.title}) LIKE ${`%${q.toLowerCase()}%`}`,
        sql`lower(${movie.director}) LIKE ${`%${q.toLowerCase()}%`}`,
      )
    : undefined

  const base = db
    .select({
      id: movie.id,
      slug: movie.slug,
      title: movie.title,
      status: movie.status,
      score: movie.score,
      coverImage: movie.coverImage,
      publishedAt: movie.publishedAt,
      updatedAt: movie.updatedAt,
      director: movie.director,
    })
    .from(movie)

  const rows = await (where ? base.where(where) : base).orderBy(desc(movie.id)).limit(200).all()

  return rows.map((row) => ({ ...row, status: row.status as ContentStatus }))
}

// ---------------------------------------------------------------------------
// Admin editable records (`getAdmin*` → `ContentForm` values)
// ---------------------------------------------------------------------------

function genreDtos(joined: { genre: { name: string; slug: string } }[] | undefined): GenreDto[] {
  return (joined ?? []).map((row) => ({ name: row.genre.name, slug: row.genre.slug }))
}

export async function getAdminReview(id: number): Promise<AdminReviewEditable | null> {
  const row = await db.query.reviews.findFirst({
    where: eq(reviews.id, id),
    with: {
      album: {
        with: { albumGenres: { with: { genre: true as const } } },
      },
    },
  })
  if (!row) return null

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    contentHtml: row.contentHtml,
    coverImage: row.coverImage,
    backgroundImage: row.backgroundImage,
    tracks: row.tracks,
    mvUrl: row.mvUrl,
    score: row.score,
    status: row.status as ContentStatus,
    album: {
      artist: row.album.artist,
      title: row.album.title,
      releaseDate: row.album.releaseDate,
      label: row.album.label,
      genres: genreDtos(row.album.albumGenres),
    },
  }
}

export async function getAdminAnime(id: number): Promise<AdminAnimeEditable | null> {
  const row = await db.query.anime.findFirst({
    where: eq(anime.id, id),
    with: { animeGenres: { with: { genre: true as const } } },
  })
  if (!row) return null

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    contentHtml: row.contentHtml,
    coverImage: row.coverImage,
    backgroundImage: row.backgroundImage,
    score: row.score,
    studio: row.studio,
    releaseDate: row.releaseDate,
    status: row.status as ContentStatus,
    genres: genreDtos(row.animeGenres),
  }
}

export async function getAdminMovie(id: number): Promise<AdminMovieEditable | null> {
  const row = await db.query.movie.findFirst({
    where: eq(movie.id, id),
    with: { movieGenres: { with: { genre: true as const } } },
  })
  if (!row) return null

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    contentHtml: row.contentHtml,
    coverImage: row.coverImage,
    backgroundImage: row.backgroundImage,
    score: row.score,
    director: row.director,
    actors: row.actors,
    region: row.region,
    releaseDate: row.releaseDate,
    status: row.status as ContentStatus,
    genres: genreDtos(row.movieGenres),
  }
}

// ---------------------------------------------------------------------------
// Dashboard + profile view-models (consumed by Deepseek's .astro pages)
// ---------------------------------------------------------------------------

/**
 * Local copies of the Round-2 contracts Deepseek added to
 * `types/content.ts` on `legion/deepseek-r2` — structurally identical, so
 * the merge lines up without touching the frozen types file here.
 */
export interface AdminDashboardData {
  reviews: number
  anime: number
  movies: number
  /** Reviews whose status is DRAFT. */
  drafts: number
  users: number
  comments: number
  latest: {
    id: number
    title: string
    status: ContentStatus
    updatedAt: Date
    views: number
  }[]
}

export interface ProfileCommentItem {
  id: number
  content: string
  createdAt: Date
  review: { slug: string; title: string } | null
  anime: { slug: string; title: string } | null
  movie: { slug: string; title: string } | null
}

export interface ProfileData {
  comments: ProfileCommentItem[]
  reviews: { id: number; slug: string; title: string; publishedAt: Date | null; status: ContentStatus }[]
}

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const reviewCount = db.select({ n: sql<number>`COUNT(*)` }).from(reviews).all()[0]?.n ?? 0
  const animeCount = db.select({ n: sql<number>`COUNT(*)` }).from(anime).all()[0]?.n ?? 0
  const movieCount = db.select({ n: sql<number>`COUNT(*)` }).from(movie).all()[0]?.n ?? 0
  const draftCount =
    db
      .select({ n: sql<number>`COUNT(*)` })
      .from(reviews)
      .where(eq(reviews.status, 'DRAFT'))
      .all()[0]?.n ?? 0
  const userCount = db.select({ n: sql<number>`COUNT(*)` }).from(users).all()[0]?.n ?? 0
  const commentCount = db.select({ n: sql<number>`COUNT(*)` }).from(comments).all()[0]?.n ?? 0

  const latestRows = await db
    .select({
      id: reviews.id,
      title: reviews.title,
      status: reviews.status,
      updatedAt: reviews.updatedAt,
      views: reviews.views,
    })
    .from(reviews)
    .orderBy(desc(reviews.updatedAt))
    .limit(5)

  return {
    reviews: reviewCount,
    anime: animeCount,
    movies: movieCount,
    drafts: draftCount,
    users: userCount,
    comments: commentCount,
    latest: latestRows.map((row) => ({ ...row, status: row.status as ContentStatus })),
  }
}

export async function getProfileData(userId: number, role: Role | string): Promise<ProfileData> {
  const isEditor = role === 'ADMIN' || role === 'EDITOR'

  const commentRows = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      reviewSlug: reviews.slug,
      reviewTitle: reviews.title,
      animeSlug: anime.slug,
      animeTitle: anime.title,
      movieSlug: movie.slug,
      movieTitle: movie.title,
    })
    .from(comments)
    .leftJoin(reviews, eq(reviews.id, comments.reviewId))
    .leftJoin(anime, eq(anime.id, comments.animeId))
    .leftJoin(movie, eq(movie.id, comments.movieId))
    .where(eq(comments.userId, userId))
    .orderBy(desc(comments.createdAt))
    .limit(100)

  const reviewRows = isEditor
    ? await db
        .select({
          id: reviews.id,
          slug: reviews.slug,
          title: reviews.title,
          publishedAt: reviews.publishedAt,
          status: reviews.status,
        })
        .from(reviews)
        .where(eq(reviews.authorId, userId))
        .orderBy(desc(reviews.updatedAt))
        .limit(100)
    : []

  return {
    comments: commentRows.map((row) => ({
      id: row.id,
      content: row.content,
      createdAt: row.createdAt,
      review:
        row.reviewSlug && row.reviewTitle
          ? { slug: row.reviewSlug, title: row.reviewTitle }
          : null,
      anime:
        row.animeSlug && row.animeTitle
          ? { slug: row.animeSlug, title: row.animeTitle }
          : null,
      movie:
        row.movieSlug && row.movieTitle
          ? { slug: row.movieSlug, title: row.movieTitle }
          : null,
    })),
    reviews: reviewRows.map((row) => ({ ...row, status: row.status as ContentStatus })),
  }
}

/** Used by the AI draft flow to preview plain text. */
export function plainText(html: string): string {
  return stripHtml(html)
}
