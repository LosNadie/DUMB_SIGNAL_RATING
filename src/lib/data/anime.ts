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
  isDbUnreachableError,
  sortDemoItems,
} from './demo-fallback'

export const animeCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  backgroundImage: true,
  score: true,
  studio: true,
  releaseDate: true,
  publishedAt: true,
  views: true,
  genres: { select: { name: true, slug: true } },
  author: { select: { username: true } },
} satisfies Prisma.AnimeSelect

export type AnimeCard = Prisma.AnimeGetPayload<{ select: typeof animeCardSelect }>

export const animeDetailSelect = {
  ...animeCardSelect,
  contentHtml: true,
  updatedAt: true,
} satisfies Prisma.AnimeSelect

export type AnimeDetail = Prisma.AnimeGetPayload<{ select: typeof animeDetailSelect }>

function buildWhere(filters: ListFilters): Prisma.AnimeWhereInput {
  const where: Prisma.AnimeWhereInput = { status: 'PUBLISHED' }

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { studio: { contains: filters.q, mode: 'insensitive' } },
    ]
  }
  if (filters.genre) {
    where.genres = { some: { slug: filters.genre } }
  }
  if (filters.year) {
    const year = Number(filters.year)
    where.releaseDate = {
      gte: new Date(Date.UTC(year, 0, 1)),
      lt: new Date(Date.UTC(year + 1, 0, 1)),
    }
  }

  return where
}

function filterDemoAnime(filters: ListFilters): Paginated<AnimeCard> {
  const q = filters.q.trim().toLowerCase()
  const filtered = DEMO_ANIME.filter((item) => {
    if (
      q &&
      !item.title.toLowerCase().includes(q) &&
      !item.studio.toLowerCase().includes(q)
    ) {
      return false
    }
    if (filters.genre && !item.genres.some((g) => g.slug === filters.genre)) {
      return false
    }
    if (filters.year) {
      const year = item.releaseDate ? item.releaseDate.getUTCFullYear() : null
      if (String(year) !== filters.year) return false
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

export async function listAnime(filters: ListFilters): Promise<Paginated<AnimeCard>> {
  try {
    const where = buildWhere(filters)
    const [items, total] = await Promise.all([
      prisma.anime.findMany({
        where,
        select: animeCardSelect,
        orderBy: toOrderBy(filters),
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.anime.count({ where }),
    ])
    return buildPaginated(items, total, filters.page, filters.pageSize)
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return filterDemoAnime(filters)
    }
    throw error
  }
}

export async function listRelatedAnime(excludeId: number, limit = 3): Promise<AnimeCard[]> {
  try {
    return await prisma.anime.findMany({
      where: { status: 'PUBLISHED', id: { not: excludeId } },
      select: animeCardSelect,
      orderBy: [{ score: 'desc' }, { publishedAt: 'desc' }],
      take: limit,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_ANIME.filter((a) => a.id !== excludeId).slice(0, limit)
    }
    throw error
  }
}

export const getAnimeBySlug = cache(async (slug: string): Promise<AnimeDetail | null> => {
  try {
    return await prisma.anime.findFirst({
      where: { slug, status: 'PUBLISHED' },
      select: animeDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_ANIME.find((a) => a.slug === slug) ?? null
    }
    throw error
  }
})

export const getAnimeById = cache(async (id: number): Promise<AnimeDetail | null> => {
  try {
    return await prisma.anime.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: animeDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_ANIME.find((a) => a.id === id) ?? null
    }
    throw error
  }
})

export async function listAnimeSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  try {
    return await prisma.anime.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_ANIME.map((a) => ({ slug: a.slug, updatedAt: a.updatedAt }))
    }
    throw error
  }
}

async function fetchAnimeYears(): Promise<number[]> {
  try {
    const rows = await prisma.$queryRaw<{ year: number }[]>`
      SELECT DISTINCT EXTRACT(YEAR FROM release_date)::int AS year
      FROM anime
      WHERE status = 'PUBLISHED' AND release_date IS NOT NULL
      ORDER BY year DESC
    `
    return rows.map((row) => row.year)
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      const years = new Set<number>()
      for (const a of DEMO_ANIME) {
        if (a.releaseDate) years.add(a.releaseDate.getUTCFullYear())
      }
      return [...years].sort((a, b) => b - a)
    }
    throw error
  }
}

export const listAnimeYears = unstable_cache(fetchAnimeYears, ['anime-years'], {
  revalidate: 300,
  tags: ['anime'],
})
