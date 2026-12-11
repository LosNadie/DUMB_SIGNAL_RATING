import type { Metadata } from 'next'
import Link from 'next/link'

import { CatalogFilters } from '@/components/catalog/catalog-filters'
import { LiquidCardDeck } from '@/components/catalog/liquid-card-deck'
import { CatalogPagination } from '@/components/catalog/pagination'
import { JsonLd } from '@/components/seo/json-ld'
import { listGenresForType, listReviews } from '@/lib/data/reviews'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { canonicalListPath, hasActiveFilters, parseListFilters } from '@/lib/search-params'

const BASE = '/music'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const filters = parseListFilters(await searchParams)
  const active = hasActiveFilters(filters) || filters.page > 1

  return buildMetadata({
    title: 'MUSIC',
    description: 'DUMB MUSIC',
    path: canonicalListPath(filters, BASE),
    noindex: Boolean(filters.q),
    ...(active ? {} : { keywords: ['乐评', '专辑推荐', '音乐评分'] }),
  })
}

export default async function MusicListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const filters = parseListFilters(await searchParams)
  const [{ items, total, page, pageCount }, genres] = await Promise.all([
    listReviews(filters),
    listGenresForType('music'),
  ])

  const deckItems = items.map((review) => ({
    id: review.id,
    href: `/music/${review.slug}`,
    title: review.album.title,
    meta: review.album.artist,
    submeta: review.album.releaseDate
      ? String(new Date(review.album.releaseDate).getUTCFullYear())
      : undefined,
    excerpt: review.excerpt,
    imageUrl: review.coverImage || review.album.coverImage,
    score: Number(review.score),
    genres: review.album.genres.map((genre) => genre.name),
  }))

  return (
    <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-24 sm:pt-28 md:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: 'MUSIC', path: BASE },
        ])}
      />
      <h1 className="sr-only">MUSIC</h1>

      <CatalogFilters
        basePath={BASE}
        filters={filters}
        genres={genres.map((genre) => ({ label: genre.name, value: genre.slug }))}
        sortLabel="排序"
        genreLabel="风格"
        searchPlaceholder="搜索专辑或艺人…"
        total={total}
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
        <LiquidCardDeck items={deckItems} ctaLabel="阅读乐评" />
      )}

      <CatalogPagination basePath={BASE} filters={filters} page={page} pageCount={pageCount} />
    </div>
  )
}
