import { eq } from 'drizzle-orm'
import type { DateLike } from '@/types/content'

/** Demo data dates arrive as `DateLike` (Date | string | null); inserts need Date. */
function asDate(value: DateLike): Date | null {
  if (!value) return null
  return value instanceof Date ? value : new Date(value)
}

import { hashSync } from 'bcryptjs'

import { db, sqlite } from './index'
import { albumGenres, albums, anime, animeGenres, genres, movie, movieGenres, reviews, users } from './schema'
import { DEMO_ANIME, DEMO_MOVIES, DEMO_REVIEWS } from './demo-data'
import { env } from '@/lib/env'
import { GENRES } from '@/lib/genres'

/**
 * `pnpm db:seed` — idempotent database bootstrap:
 *   1. admin account (`SEED_ADMIN_*`, role=ADMIN, status=ENABLED, bcrypt cost 10)
 *   2. the full 117-genre catalogue from `lib/genres.ts`
 *   3. all 20 demo records (8 reviews + 6 anime + 6 movies) with covers,
 *      genre links, tracks/actors and full article bodies
 *
 * Safe to run repeatedly: existing rows are detected by unique keys and left
 * untouched, so re-running never duplicates or errors.
 */

function upsertGenre(name: string, slug: string): number {
  const existing = db
    .select({ id: genres.id })
    .from(genres)
    .where(eq(genres.slug, slug))
    .limit(1)
    .all()[0]
  if (existing) return existing.id

  const byName = db
    .select({ id: genres.id })
    .from(genres)
    .where(eq(genres.name, name))
    .limit(1)
    .all()[0]
  if (byName) return byName.id

  const inserted = db
    .insert(genres)
    .values({ name, slug })
    .returning({ id: genres.id })
    .all()[0]
  return inserted.id
}

function seedGenres(): void {
  for (const genre of GENRES) {
    upsertGenre(genre.name, genre.slug)
  }
}

function seedAdmin(): number {
  const username = env.SEED_ADMIN_USERNAME
  const existing = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1)
    .all()[0]
  if (existing) return existing.id

  const passwordHash = hashSync(env.SEED_ADMIN_PASSWORD, 10)
  const inserted = db
    .insert(users)
    .values({
      username,
      email: env.SEED_ADMIN_EMAIL,
      passwordHash,
      role: 'ADMIN',
      status: 'ENABLED',
      updatedAt: new Date(),
    })
    .returning({ id: users.id })
    .all()[0]
  return inserted.id
}

// (bcryptjs hashSync keeps the seed script fully synchronous.)

function genreIdsFor(names: { name: string; slug: string }[]): number[] {
  return names.map((g) => upsertGenre(g.name, g.slug))
}

function seedDemoReviews(adminId: number): void {
  for (const item of DEMO_REVIEWS) {
    const exists = db
      .select({ id: reviews.id })
      .from(reviews)
      .where(eq(reviews.slug, item.slug))
      .limit(1)
      .all()[0]
    if (exists) continue

    const albumId = db
      .insert(albums)
      .values({
        title: item.album.title,
        artist: item.album.artist,
        coverImage: item.album.coverImage,
        releaseDate: asDate(item.album.releaseDate),
        label: item.album.label ?? null,
        description: item.album.description ?? null,
        updatedAt: new Date(),
      })
      .returning({ id: albums.id })
      .all()[0].id

    for (const genreId of genreIdsFor(item.album.genres)) {
      db.insert(albumGenres).values({ albumId, genreId }).onConflictDoNothing().run()
    }

    db.insert(reviews)
      .values({
        id: item.id,
        slug: item.slug,
        albumId,
        authorId: adminId,
        title: item.title,
        excerpt: item.excerpt,
        contentHtml: item.contentHtml,
        coverImage: item.coverImage,
        tracks: item.tracks,
        mvUrl: item.mvUrl,
        backgroundImage: item.backgroundImage,
        score: item.score,
        views: item.views,
        status: 'PUBLISHED',
        publishedAt: asDate(item.publishedAt),
        createdAt: asDate(item.publishedAt) ?? new Date(),
        updatedAt: asDate(item.updatedAt) ?? new Date(),
      })
      .onConflictDoNothing()
      .run()
  }
}

function seedDemoAnime(adminId: number): void {
  for (const item of DEMO_ANIME) {
    const exists = db
      .select({ id: anime.id })
      .from(anime)
      .where(eq(anime.slug, item.slug))
      .limit(1)
      .all()[0]
    if (exists) continue

    const insertedId = db
      .insert(anime)
      .values({
        id: item.id,
        slug: item.slug,
        authorId: adminId,
        title: item.title,
        excerpt: item.excerpt,
        contentHtml: item.contentHtml,
        coverImage: item.coverImage,
        backgroundImage: item.backgroundImage,
        score: item.score,
        studio: item.studio,
        releaseDate: asDate(item.releaseDate),
        views: item.views,
        status: 'PUBLISHED',
        publishedAt: asDate(item.publishedAt),
        createdAt: asDate(item.publishedAt) ?? new Date(),
        updatedAt: asDate(item.updatedAt) ?? new Date(),
      })
      .returning({ id: anime.id })
      .all()[0].id

    for (const genreId of genreIdsFor(item.genres)) {
      db.insert(animeGenres).values({ animeId: insertedId, genreId }).onConflictDoNothing().run()
    }
  }
}

function seedDemoMovies(adminId: number): void {
  for (const item of DEMO_MOVIES) {
    const exists = db
      .select({ id: movie.id })
      .from(movie)
      .where(eq(movie.slug, item.slug))
      .limit(1)
      .all()[0]
    if (exists) continue

    const insertedId = db
      .insert(movie)
      .values({
        id: item.id,
        slug: item.slug,
        authorId: adminId,
        title: item.title,
        excerpt: item.excerpt,
        contentHtml: item.contentHtml,
        coverImage: item.coverImage,
        backgroundImage: item.backgroundImage,
        score: item.score,
        director: item.director,
        actors: item.actors,
        region: item.region,
        releaseDate: asDate(item.releaseDate),
        views: item.views,
        status: 'PUBLISHED',
        publishedAt: asDate(item.publishedAt),
        createdAt: asDate(item.publishedAt) ?? new Date(),
        updatedAt: asDate(item.updatedAt) ?? new Date(),
      })
      .returning({ id: movie.id })
      .all()[0].id

    for (const genreId of genreIdsFor(item.genres)) {
      db.insert(movieGenres).values({ movieId: insertedId, genreId }).onConflictDoNothing().run()
    }
  }
}

function countRows(table: 'users' | 'genres' | 'reviews' | 'anime' | 'movie'): number {
  const row = sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }
  return row.n
}

function main() {
  const adminId = seedAdmin()
  seedGenres()

  // The three content groups run in one transaction: all seeded or none.
  const seedAll = sqlite.transaction(() => {
    seedDemoReviews(adminId)
    seedDemoAnime(adminId)
    seedDemoMovies(adminId)
  })
  seedAll()

  console.log(
    `[db:seed] users=${countRows('users')} genres=${countRows('genres')} reviews=${countRows(
      'reviews',
    )} anime=${countRows('anime')} movie=${countRows('movie')}`,
  )
}

main()
