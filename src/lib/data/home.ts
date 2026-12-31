import { desc, eq, sql } from 'drizzle-orm'

import { db } from '@/db'
import { albumGenres, albums, anime, animeGenres, genres, movie, movieGenres, reviews } from '@/db/schema'
import type { FeaturedCategory, HomeData, HomeFeedItem } from '@/types/content'

/**
 * Homepage feed (latest published items per category + counts).
 *
 * The old implementation cached with `unstable_cache` (Next.js); Astro
 * renders on demand, so this is a plain query — the homepage stays fully
 * crawlable and the shape of `HomeData` (frozen in `types/content.ts`) is
 * unchanged, keeping `LiquidMetalHero` untouched.
 */

const PUBLISHED = 'PUBLISHED'

function timestamp(publishedAt: Date | null, updatedAt: Date): number {
  return Math.max(publishedAt?.getTime() ?? 0, updatedAt.getTime())
}

function mapGenreNames(joined: { genre: { name: string } }[] | undefined): string[] {
  return (joined ?? []).map((row) => row.genre.name)
}

interface ReviewFeedRow {
  id: number
  slug: string
  title: string
  coverImage: string | null
  score: number
  publishedAt: Date | null
  updatedAt: Date
  album: {
    title: string
    artist: string
    coverImage: string | null
    albumGenres?: { genre: { name: string } }[]
  }
}

function toMusicItem(item: ReviewFeedRow): HomeFeedItem {
  return {
    id: item.id,
    category: 'MUSIC',
    title: item.album.title,
    meta: item.album.artist,
    imageUrl: item.coverImage || item.album.coverImage || '',
    path: `/music/${item.slug}`,
    score: item.score,
    genres: mapGenreNames(item.album.albumGenres).slice(0, 2),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }
}

function loadMusicItems(): Promise<HomeFeedItem[]> {
  return db.query.reviews
    .findMany({
      where: eq(reviews.status, PUBLISHED),
      orderBy: [desc(reviews.publishedAt), desc(reviews.id)],
      limit: 6,
      with: {
        album: {
          with: { albumGenres: { with: { genre: true as const }, limit: 2 } },
        },
      },
    })
    .then((rows) => (rows as ReviewFeedRow[]).map(toMusicItem))
}

interface AnimeFeedRow {
  id: number
  slug: string
  title: string
  coverImage: string | null
  backgroundImage: string | null
  score: number
  studio: string
  publishedAt: Date | null
  updatedAt: Date
  animeGenres?: { genre: { name: string } }[]
}

function toAnimeItem(item: AnimeFeedRow): HomeFeedItem {
  return {
    id: item.id,
    category: 'ANIME',
    title: item.title,
    meta: item.studio,
    imageUrl: item.coverImage || item.backgroundImage || '',
    path: `/anime/${item.slug}`,
    score: item.score,
    genres: mapGenreNames(item.animeGenres).slice(0, 2),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }
}

function loadAnimeItems(): Promise<HomeFeedItem[]> {
  return db.query.anime
    .findMany({
      where: eq(anime.status, PUBLISHED),
      orderBy: [desc(anime.publishedAt), desc(anime.id)],
      limit: 6,
      with: { animeGenres: { with: { genre: true as const }, limit: 2 } },
    })
    .then((rows) => (rows as AnimeFeedRow[]).map(toAnimeItem))
}

interface MovieFeedRow {
  id: number
  slug: string
  title: string
  coverImage: string | null
  backgroundImage: string | null
  score: number
  director: string
  publishedAt: Date | null
  updatedAt: Date
  movieGenres?: { genre: { name: string } }[]
}

function toMovieItem(item: MovieFeedRow): HomeFeedItem {
  return {
    id: item.id,
    category: 'MOVIE',
    title: item.title,
    meta: item.director,
    imageUrl: item.coverImage || item.backgroundImage || '',
    path: `/movie/${item.slug}`,
    score: item.score,
    genres: mapGenreNames(item.movieGenres).slice(0, 2),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }
}

function loadMovieItems(): Promise<HomeFeedItem[]> {
  return db.query.movie
    .findMany({
      where: eq(movie.status, PUBLISHED),
      orderBy: [desc(movie.publishedAt), desc(movie.id)],
      limit: 6,
      with: { movieGenres: { with: { genre: true as const }, limit: 2 } },
    })
    .then((rows) => (rows as MovieFeedRow[]).map(toMovieItem))
}

function counts(): { music: number; anime: number; movie: number } {
  return {
    music: db
      .select({ n: sql<number>`COUNT(*)` })
      .from(reviews)
      .where(eq(reviews.status, PUBLISHED))
      .all()[0]?.n ?? 0,
    anime: db
      .select({ n: sql<number>`COUNT(*)` })
      .from(anime)
      .where(eq(anime.status, PUBLISHED))
      .all()[0]?.n ?? 0,
    movie: db
      .select({ n: sql<number>`COUNT(*)` })
      .from(movie)
      .where(eq(movie.status, PUBLISHED))
      .all()[0]?.n ?? 0,
  }
}

export async function getHomeData(): Promise<HomeData> {
  const [musicItems, animeItems, movieItems] = await Promise.all([
    loadMusicItems(),
    loadAnimeItems(),
    loadMovieItems(),
  ])

  // Interleave categories so the marquee shows rich visual variety right away.
  const interleaved: HomeFeedItem[] = []
  const maxLen = Math.max(musicItems.length, animeItems.length, movieItems.length)
  for (let i = 0; i < maxLen; i += 1) {
    if (musicItems[i]) interleaved.push(musicItems[i])
    if (animeItems[i]) interleaved.push(animeItems[i])
    if (movieItems[i]) interleaved.push(movieItems[i])
  }

  return {
    featured: interleaved,
    latestByCategory: {
      music: musicItems[0] ?? null,
      anime: animeItems[0] ?? null,
      movie: movieItems[0] ?? null,
    },
    counts: counts(),
  }
}

export type { FeaturedCategory }
