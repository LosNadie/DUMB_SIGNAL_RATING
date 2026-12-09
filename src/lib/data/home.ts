import 'server-only'

import { unstable_cache } from 'next/cache'

import { prisma } from '@/lib/prisma'

import { allowDemoFallback, DEMO_HOME_DATA, isDbUnreachableError } from './demo-fallback'

export type FeaturedCategory = 'MUSIC' | 'ANIME' | 'MOVIE'

export interface FeaturedContent {
  id: number
  category: FeaturedCategory
  title: string
  meta: string
  imageUrl: string
  path: string
  score: number
  genres: string[]
  timestamp: number
}

export interface HomeData {
  featured: FeaturedContent[]
  latestByCategory: {
    music: FeaturedContent | null
    anime: FeaturedContent | null
    movie: FeaturedContent | null
  }
  counts: { music: number; anime: number; movie: number }
}

/**
 * The newest items of every category, cached for 5 minutes so the homepage
 * loads instantaneously while staying crawlable and rich for the hero strip.
 */
async function loadHomeData(): Promise<HomeData> {
  try {
    const [reviews, animes, movies, musicCount, animeCount, movieCount] = await Promise.all([
    prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      select: {
        id: true,
        slug: true,
        title: true,
        coverImage: true,
        score: true,
        publishedAt: true,
        updatedAt: true,
        album: {
          select: {
            title: true,
            artist: true,
            coverImage: true,
            genres: { select: { name: true }, take: 2 },
          },
        },
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      take: 6,
    }),
    prisma.anime.findMany({
      where: { status: 'PUBLISHED' },
      select: {
        id: true,
        slug: true,
        title: true,
        coverImage: true,
        backgroundImage: true,
        score: true,
        studio: true,
        publishedAt: true,
        updatedAt: true,
        genres: { select: { name: true }, take: 2 },
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      take: 6,
    }),
    prisma.movie.findMany({
      where: { status: 'PUBLISHED' },
      select: {
        id: true,
        slug: true,
        title: true,
        coverImage: true,
        backgroundImage: true,
        score: true,
        director: true,
        publishedAt: true,
        updatedAt: true,
        genres: { select: { name: true }, take: 2 },
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      take: 6,
    }),
    prisma.review.count({ where: { status: 'PUBLISHED' } }),
    prisma.anime.count({ where: { status: 'PUBLISHED' } }),
    prisma.movie.count({ where: { status: 'PUBLISHED' } }),
  ])

  const timestamp = (publishedAt: Date | null, updatedAt: Date) =>
    Math.max(publishedAt?.getTime() ?? 0, updatedAt.getTime())

  const musicItems: FeaturedContent[] = reviews.map((item) => ({
    id: item.id,
    category: 'MUSIC',
    title: item.album.title,
    meta: item.album.artist,
    imageUrl: item.coverImage || item.album.coverImage || '',
    path: `/music/${item.slug}`,
    score: Number(item.score),
    genres: item.album.genres.map((g) => g.name),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }))

  const animeItems: FeaturedContent[] = animes.map((item) => ({
    id: item.id,
    category: 'ANIME',
    title: item.title,
    meta: item.studio,
    imageUrl: item.coverImage || item.backgroundImage || '',
    path: `/anime/${item.slug}`,
    score: Number(item.score),
    genres: item.genres.map((g) => g.name),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }))

  const movieItems: FeaturedContent[] = movies.map((item) => ({
    id: item.id,
    category: 'MOVIE',
    title: item.title,
    meta: item.director,
    imageUrl: item.coverImage || item.backgroundImage || '',
    path: `/movie/${item.slug}`,
    score: Number(item.score),
    genres: item.genres.map((g) => g.name),
    timestamp: timestamp(item.publishedAt, item.updatedAt),
  }))

  // Interleave categories so the marquee shows rich visual variety right away
  const interleaved: FeaturedContent[] = []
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
      counts: { music: musicCount, anime: animeCount, movie: movieCount },
    }
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_HOME_DATA
    }
    throw error
  }
}

export const getHomeData = unstable_cache(loadHomeData, ['home-data'], {
  revalidate: 300,
  tags: ['home', 'reviews', 'anime', 'movies'],
})
