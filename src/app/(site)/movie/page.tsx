import type { Metadata } from 'next'
import Link from 'next/link'

import { CatalogFilters } from '@/components/catalog/catalog-filters'
import { LiquidCardDeck } from '@/components/catalog/liquid-card-deck'
import { CatalogPagination } from '@/components/catalog/pagination'
import { JsonLd } from '@/components/seo/json-ld'
import { listMovies, listMovieRegions } from '@/lib/data/movies'
import { listGenresForType } from '@/lib/data/reviews'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { canonicalListPath, hasActiveFilters, parseListFilters } from '@/lib/search-params'

const BASE = '/movie'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const filters = parseListFilters(await searchParams, { withRegion: true })

  return buildMetadata({
    title: 'MOVIE',
    description: 'DUMB MOVIE',
    path: canonicalListPath(filters, BASE),
    noindex: Boolean(filters.q),
    ...(hasActiveFilters(filters) ? {} : { keywords: ['电影', '影评', '电影评分'] }),
  })
}

export default async function MovieListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const filters = parseListFilters(await searchParams, { withRegion: true })
  const [{ items, total, page, pageCount }, genres, regions] = await Promise.all([
    listMovies(filters),
    listGenresForType('movie'),
    listMovieRegions(),
  ])

  const deckItems = items.map((movie) => ({
    id: movie.id,
    href: `/movie/${movie.slug}`,
    title: movie.title,
    meta: movie.director,
    submeta: [
      movie.region,
      movie.releaseDate ? String(new Date(movie.releaseDate).getUTCFullYear()) : null,
    ]
      .filter(Boolean)
      .join(' · '),
    excerpt: movie.excerpt,
    imageUrl: movie.coverImage || movie.backgroundImage,
    score: Number(movie.score),
    genres: movie.genres.map((genre) => genre.name),
  }))

  return (
    <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-24 sm:pt-28 md:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: 'MOVIE', path: BASE },
        ])}
      />
      <h1 className="sr-only">MOVIE</h1>

      <CatalogFilters
        basePath={BASE}
        filters={filters}
        genres={genres.map((genre) => ({ label: genre.name, value: genre.slug }))}
        sortLabel="排序"
        genreLabel="类型"
        searchPlaceholder="搜索片名、导演或演员…"
        total={total}
        extra={{
          label: '地区',
          name: 'region',
          placeholder: '地区',
          options: regions.map((region) => ({ label: region, value: region })),
        }}
      />

      {deckItems.length === 0 ? (
        <div className="liquid-glass mt-8 rounded-[24px] py-20 text-center">
          <Link
            href={BASE}
            className="text-[0.875rem] font-medium text-[#dde1e8] underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white"
          >
            重置筛选
          </Link>
        </div>
      ) : (
        <LiquidCardDeck items={deckItems} ctaLabel="阅读影评" />
      )}

      <CatalogPagination basePath={BASE} filters={filters} page={page} pageCount={pageCount} />
    </div>
  )
}
