import type { Metadata } from 'next'
import Link from 'next/link'

import { CatalogFilters } from '@/components/catalog/catalog-filters'
import { LiquidCardDeck } from '@/components/catalog/liquid-card-deck'
import { CatalogPagination } from '@/components/catalog/pagination'
import { JsonLd } from '@/components/seo/json-ld'
import { listAnime, listAnimeYears } from '@/lib/data/anime'
import { listGenresForType } from '@/lib/data/reviews'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { canonicalListPath, hasActiveFilters, parseListFilters } from '@/lib/search-params'

const BASE = '/anime'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const filters = parseListFilters(await searchParams, { withYear: true })

  return buildMetadata({
    title: 'ANIME',
    description: 'DUMB ANIME',
    path: canonicalListPath(filters, BASE),
    noindex: Boolean(filters.q),
    ...(hasActiveFilters(filters) ? {} : { keywords: ['动漫', '动画推荐', '番剧评分'] }),
  })
}

export default async function AnimeListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const filters = parseListFilters(await searchParams, { withYear: true })
  const [{ items, total, page, pageCount }, genres, years] = await Promise.all([
    listAnime(filters),
    listGenresForType('anime'),
    listAnimeYears(),
  ])

  const deckItems = items.map((anime) => ({
    id: anime.id,
    href: `/anime/${anime.slug}`,
    title: anime.title,
    meta: anime.studio,
    submeta: anime.releaseDate ? String(new Date(anime.releaseDate).getUTCFullYear()) : undefined,
    excerpt: anime.excerpt,
    imageUrl: anime.coverImage || anime.backgroundImage,
    score: Number(anime.score),
    genres: anime.genres.map((genre) => genre.name),
  }))

  return (
    <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-24 sm:pt-28 md:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: 'ANIME', path: BASE },
        ])}
      />
      <h1 className="sr-only">ANIME</h1>

      <CatalogFilters
        basePath={BASE}
        filters={filters}
        genres={genres.map((genre) => ({ label: genre.name, value: genre.slug }))}
        sortLabel="排序"
        genreLabel="类型"
        searchPlaceholder="搜索作品或制作公司…"
        total={total}
        extra={{
          label: '年份',
          name: 'year',
          placeholder: '年份',
          options: years.map((year) => ({ label: String(year), value: String(year) })),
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
        <LiquidCardDeck items={deckItems} ctaLabel="查看档案" />
      )}

      <CatalogPagination basePath={BASE} filters={filters} page={page} pageCount={pageCount} />
    </div>
  )
}
