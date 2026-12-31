import { and, desc, eq, or } from 'drizzle-orm'

import { db } from '@/db'
import { albums, anime, movie, reviews } from '@/db/schema'
import type { SearchResultItem, SearchType } from '@/types/content'

import { containsIgnoreCase } from './shared'

/**
 * Cross-category search on Drizzle + SQLite. Same exports as the old Prisma
 * module: `SEARCH_LIMIT`, `parseSearchQuery`, `searchContent`, `SearchResult`.
 */

export const SEARCH_LIMIT = 20

export type SearchResult = SearchResultItem

function normaliseType(value: string | string[] | undefined): SearchType {
  const raw = Array.isArray(value) ? value[0] : value
  return raw === 'music' || raw === 'anime' || raw === 'movie' ? raw : 'all'
}

export function parseSearchQuery(searchParams: Record<string, string | string[] | undefined>) {
  const raw = searchParams.q
  const q = (Array.isArray(raw) ? raw[0] : raw ?? '').trim().slice(0, 120)
  return { q, type: normaliseType(searchParams.type) }
}

export async function searchContent(q: string, type: SearchType): Promise<SearchResult[]> {
  if (!q) return []

  const wantMusic = type === 'all' || type === 'music'
  const wantAnime = type === 'all' || type === 'anime'
  const wantMovie = type === 'all' || type === 'movie'

  const [reviewRows, animeRows, movieRows] = await Promise.all([
    wantMusic
      ? db
          .select({
            id: reviews.id,
            slug: reviews.slug,
            title: reviews.title,
            excerpt: reviews.excerpt,
            coverImage: reviews.coverImage,
            albumTitle: albums.title,
            artist: albums.artist,
            albumCover: albums.coverImage,
            score: reviews.score,
            publishedAt: reviews.publishedAt,
          })
          .from(reviews)
          .innerJoin(albums, eq(albums.id, reviews.albumId))
          .where(
            and(
              eq(reviews.status, 'PUBLISHED'),
              or(
                containsIgnoreCase(reviews.title, q),
                containsIgnoreCase(albums.title, q),
                containsIgnoreCase(albums.artist, q),
              ),
            ),
          )
          .orderBy(desc(reviews.publishedAt), desc(reviews.id))
          .limit(SEARCH_LIMIT)
      : Promise.resolve([]),
    wantAnime
      ? db
          .select({
            id: anime.id,
            slug: anime.slug,
            title: anime.title,
            excerpt: anime.excerpt,
            coverImage: anime.coverImage,
            studio: anime.studio,
            score: anime.score,
            publishedAt: anime.publishedAt,
          })
          .from(anime)
          .where(
            and(
              eq(anime.status, 'PUBLISHED'),
              or(containsIgnoreCase(anime.title, q), containsIgnoreCase(anime.studio, q)),
            ),
          )
          .orderBy(desc(anime.publishedAt), desc(anime.id))
          .limit(SEARCH_LIMIT)
      : Promise.resolve([]),
    wantMovie
      ? db
          .select({
            id: movie.id,
            slug: movie.slug,
            title: movie.title,
            excerpt: movie.excerpt,
            coverImage: movie.coverImage,
            director: movie.director,
            score: movie.score,
            publishedAt: movie.publishedAt,
          })
          .from(movie)
          .where(
            and(
              eq(movie.status, 'PUBLISHED'),
              or(
                containsIgnoreCase(movie.title, q),
                containsIgnoreCase(movie.director, q),
                containsIgnoreCase(movie.actors, q),
              ),
            ),
          )
          .orderBy(desc(movie.publishedAt), desc(movie.id))
          .limit(SEARCH_LIMIT)
      : Promise.resolve([]),
  ])

  const results: SearchResult[] = [
    ...reviewRows.map((item) => ({
      id: item.id,
      type: 'music' as const,
      title: item.albumTitle || item.title,
      meta: item.artist,
      excerpt: item.excerpt,
      imageUrl: item.coverImage || item.albumCover,
      path: `/music/${item.slug}`,
      score: item.score,
      publishedAt: item.publishedAt,
    })),
    ...animeRows.map((item) => ({
      id: item.id,
      type: 'anime' as const,
      title: item.title,
      meta: item.studio,
      excerpt: item.excerpt,
      imageUrl: item.coverImage,
      path: `/anime/${item.slug}`,
      score: item.score,
      publishedAt: item.publishedAt,
    })),
    ...movieRows.map((item) => ({
      id: item.id,
      type: 'movie' as const,
      title: item.title,
      meta: item.director,
      excerpt: item.excerpt,
      imageUrl: item.coverImage,
      path: `/movie/${item.slug}`,
      score: item.score,
      publishedAt: item.publishedAt,
    })),
  ]

  const timeOf = (value: SearchResult['publishedAt']): number =>
    value instanceof Date ? value.getTime() : value ? new Date(value).getTime() : 0

  return results.sort((left, right) => timeOf(right.publishedAt) - timeOf(left.publishedAt))
}
