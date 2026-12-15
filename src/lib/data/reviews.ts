import 'server-only'

import { Prisma } from '@prisma/client'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { prisma } from '@/lib/prisma'
import { buildPaginated, type Paginated } from '@/lib/pagination'
import type { ListFilters } from '@/lib/search-params'
import { toOrderBy } from '@/lib/search-params'

import {
  allowDemoFallback,
  DEMO_ANIME,
  DEMO_MOVIES,
  DEMO_REVIEWS,
  isDbUnreachableError,
  sortDemoItems,
} from './demo-fallback'

/** Card-sized projection — never select contentHtml for lists. */
export const reviewCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  tracks: true,
  coverImage: true,
  score: true,
  publishedAt: true,
  views: true,
  album: {
    select: {
      id: true,
      title: true,
      artist: true,
      coverImage: true,
      releaseDate: true,
      genres: { select: { name: true, slug: true } },
    },
  },
  author: { select: { username: true } },
} satisfies Prisma.ReviewSelect

export type ReviewCard = Prisma.ReviewGetPayload<{ select: typeof reviewCardSelect }>

export const reviewDetailSelect = {
  ...reviewCardSelect,
  contentHtml: true,
  tracks: true,
  mvUrl: true,
  backgroundImage: true,
  updatedAt: true,
  album: {
    select: {
      id: true,
      title: true,
      artist: true,
      coverImage: true,
      releaseDate: true,
      label: true,
      description: true,
      genres: { select: { name: true, slug: true } },
    },
  },
} satisfies Prisma.ReviewSelect

export type ReviewDetail = Prisma.ReviewGetPayload<{ select: typeof reviewDetailSelect }>

function buildWhere(filters: ListFilters): Prisma.ReviewWhereInput {
  const where: Prisma.ReviewWhereInput = { status: 'PUBLISHED' }

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { album: { title: { contains: filters.q, mode: 'insensitive' } } },
      { album: { artist: { contains: filters.q, mode: 'insensitive' } } },
    ]
  }
  if (filters.genre) {
    where.album = { genres: { some: { slug: filters.genre } } }
  }

  return where
}

function filterDemoReviews(filters: ListFilters): Paginated<ReviewCard> {
  const q = filters.q.trim().toLowerCase()
  const filtered = DEMO_REVIEWS.filter((item) => {
    if (
      q &&
      !item.title.toLowerCase().includes(q) &&
      !item.album.title.toLowerCase().includes(q) &&
      !item.album.artist.toLowerCase().includes(q)
    ) {
      return false
    }
    if (filters.genre && !item.album.genres.some((g) => g.slug === filters.genre)) {
      return false
    }
    return true
  })
  const sorted = sortDemoItems(filtered, filters)
  const start = (filters.page - 1) * filters.pageSize
  return buildPaginated(
    sorted.slice(start, start + filters.pageSize),
    sorted.length,
    filters.page,
    filters.pageSize,
  )
}

export async function listReviews(filters: ListFilters): Promise<Paginated<ReviewCard>> {
  try {
    const where = buildWhere(filters)
    const [items, total] = await Promise.all([
      prisma.review.findMany({
        where,
        select: reviewCardSelect,
        orderBy: toOrderBy(filters),
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.review.count({ where }),
    ])

    return buildPaginated(items, total, filters.page, filters.pageSize)
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return filterDemoReviews(filters)
    }
    throw error
  }
}

export async function listRelatedReviews(excludeId: number, limit = 3): Promise<ReviewCard[]> {
  try {
    return await prisma.review.findMany({
      where: { status: 'PUBLISHED', id: { not: excludeId } },
      select: reviewCardSelect,
      orderBy: [{ score: 'desc' }, { publishedAt: 'desc' }],
      take: limit,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_REVIEWS.filter((r) => r.id !== excludeId).slice(0, limit)
    }
    throw error
  }
}

/** Cached per request so generateMetadata and the page share one query. */
export const getReviewBySlug = cache(async (slug: string): Promise<ReviewDetail | null> => {
  try {
    return await prisma.review.findFirst({
      where: { slug, status: 'PUBLISHED' },
      select: reviewDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_REVIEWS.find((r) => r.slug === slug) ?? null
    }
    throw error
  }
})

export const getReviewById = cache(async (id: number): Promise<ReviewDetail | null> => {
  try {
    return await prisma.review.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: reviewDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_REVIEWS.find((r) => r.id === id) ?? null
    }
    throw error
  }
})

export async function listReviewSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  try {
    return await prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_REVIEWS.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt }))
    }
    throw error
  }
}

function demoGenresForType(type: 'music' | 'anime' | 'movie') {
  const map = new Map<string, string>()
  if (type === 'music') {
    for (const r of DEMO_REVIEWS) {
      for (const g of r.album.genres) map.set(g.slug, g.name)
    }
  } else if (type === 'anime') {
    for (const a of DEMO_ANIME) {
      for (const g of a.genres) map.set(g.slug, g.name)
    }
  } else {
    for (const m of DEMO_MOVIES) {
      for (const g of m.genres) map.set(g.slug, g.name)
    }
  }
  return [...map.entries()]
    .map(([slug, name]) => ({ name, slug }))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
}

async function fetchGenresForType(type: 'music' | 'anime' | 'movie') {
  try {
    const rows =
      type === 'music'
        ? await prisma.genre.findMany({
            where: { albums: { some: { reviews: { some: { status: 'PUBLISHED' } } } } },
            select: { name: true, slug: true },
            orderBy: { name: 'asc' },
          })
        : type === 'anime'
          ? await prisma.genre.findMany({
              where: { animes: { some: { status: 'PUBLISHED' } } },
              select: { name: true, slug: true },
              orderBy: { name: 'asc' },
            })
          : await prisma.genre.findMany({
              where: { movies: { some: { status: 'PUBLISHED' } } },
              select: { name: true, slug: true },
              orderBy: { name: 'asc' },
            })
    return rows
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return demoGenresForType(type)
    }
    throw error
  }
}

export const listGenresForType = unstable_cache(fetchGenresForType, ['genres-by-type'], {
  revalidate: 300,
  tags: ['reviews', 'anime', 'movies'],
})
