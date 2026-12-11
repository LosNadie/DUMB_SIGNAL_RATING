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
  DEMO_MOVIES,
  isDbUnreachableError,
  sortDemoItems,
} from './demo-fallback'

export const movieCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  backgroundImage: true,
  score: true,
  director: true,
  actors: true,
  region: true,
  releaseDate: true,
  publishedAt: true,
  views: true,
  genres: { select: { name: true, slug: true } },
  author: { select: { username: true } },
} satisfies Prisma.MovieSelect

export type MovieCard = Prisma.MovieGetPayload<{ select: typeof movieCardSelect }>

export const movieDetailSelect = {
  ...movieCardSelect,
  contentHtml: true,
  updatedAt: true,
} satisfies Prisma.MovieSelect

export type MovieDetail = Prisma.MovieGetPayload<{ select: typeof movieDetailSelect }>

function buildWhere(filters: ListFilters): Prisma.MovieWhereInput {
  const where: Prisma.MovieWhereInput = { status: 'PUBLISHED' }

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { director: { contains: filters.q, mode: 'insensitive' } },
      { actors: { has: filters.q } },
    ]
  }
  if (filters.genre) {
    where.genres = { some: { slug: filters.genre } }
  }
  if (filters.region) {
    where.region = filters.region
  }

  return where
}

function filterDemoMovies(filters: ListFilters): Paginated<MovieCard> {
  const q = filters.q.trim().toLowerCase()
  const filtered = DEMO_MOVIES.filter((item) => {
    if (
      q &&
      !item.title.toLowerCase().includes(q) &&
      !item.director.toLowerCase().includes(q) &&
      !item.actors.some((actor) => actor.toLowerCase().includes(q))
    ) {
      return false
    }
    if (filters.genre && !item.genres.some((g) => g.slug === filters.genre)) {
      return false
    }
    if (filters.region && item.region !== filters.region) {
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

export async function listMovies(filters: ListFilters): Promise<Paginated<MovieCard>> {
  try {
    const where = buildWhere(filters)
    const [items, total] = await Promise.all([
      prisma.movie.findMany({
        where,
        select: movieCardSelect,
        orderBy: toOrderBy(filters),
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.movie.count({ where }),
    ])
    return buildPaginated(items, total, filters.page, filters.pageSize)
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return filterDemoMovies(filters)
    }
    throw error
  }
}

export async function listRelatedMovies(excludeId: number, limit = 3): Promise<MovieCard[]> {
  try {
    return await prisma.movie.findMany({
      where: { status: 'PUBLISHED', id: { not: excludeId } },
      select: movieCardSelect,
      orderBy: [{ score: 'desc' }, { publishedAt: 'desc' }],
      take: limit,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_MOVIES.filter((m) => m.id !== excludeId).slice(0, limit)
    }
    throw error
  }
}

export const getMovieBySlug = cache(async (slug: string): Promise<MovieDetail | null> => {
  try {
    return await prisma.movie.findFirst({
      where: { slug, status: 'PUBLISHED' },
      select: movieDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_MOVIES.find((m) => m.slug === slug) ?? null
    }
    throw error
  }
})

export const getMovieById = cache(async (id: number): Promise<MovieDetail | null> => {
  try {
    return await prisma.movie.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: movieDetailSelect,
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_MOVIES.find((m) => m.id === id) ?? null
    }
    throw error
  }
})

export async function listMovieSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  try {
    return await prisma.movie.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    })
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      return DEMO_MOVIES.map((m) => ({ slug: m.slug, updatedAt: m.updatedAt }))
    }
    throw error
  }
}

async function fetchMovieRegions(): Promise<string[]> {
  try {
    const rows = await prisma.movie.findMany({
      where: { status: 'PUBLISHED', region: { not: null } },
      select: { region: true },
      distinct: ['region'],
      orderBy: { region: 'asc' },
    })
    return rows.map((row) => row.region).filter((region): region is string => Boolean(region))
  } catch (error) {
    if (allowDemoFallback() && isDbUnreachableError(error)) {
      const regions = new Set<string>()
      for (const m of DEMO_MOVIES) {
        if (m.region) regions.add(m.region)
      }
      return [...regions].sort((a, b) => a.localeCompare(b, 'zh-CN'))
    }
    throw error
  }
}

export const listMovieRegions = unstable_cache(fetchMovieRegions, ['movie-regions'], {
  revalidate: 300,
  tags: ['movies'],
})
