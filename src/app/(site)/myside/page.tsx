import type { Metadata } from 'next'

import type { CoverItem } from '@/components/catalog/cover-focus'
import { MySideStage, type Collection } from '@/components/catalog/myside-stage'
import { JsonLd } from '@/components/seo/json-ld'
import { ChromeBackdrop } from '@/components/site/chrome-backdrop'
import { listAnime } from '@/lib/data/anime'
import { listMovies } from '@/lib/data/movies'
import { listReviews } from '@/lib/data/reviews'
import { DECK_PAGE_SIZE } from '@/lib/pagination'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { parseListFilters } from '@/lib/search-params'

const BASE = '/myside'

export const metadata: Metadata = buildMetadata({
  title: 'MYSIDE',
  description: 'DUMB SIGNAL 的全部收藏：专辑乐评、动漫与电影，在同一圈封面上轮转。',
  path: BASE,
  keywords: ['影音档案', '乐评', '动漫', '电影', 'DUMB SIGNAL'],
})

export default async function MySidePage() {
  // Whole catalog in one request — the three rows are shelves, not pages.
  const filters = { ...parseListFilters({}, { pageSize: DECK_PAGE_SIZE }), page: 1 }

  const [reviews, animes, movies] = await Promise.all([
    listReviews({ ...filters }),
    listAnime({ ...filters }),
    listMovies({ ...filters }),
  ])

  const musicItems: CoverItem[] = reviews.items.map((review) => ({
    id: review.id,
    href: `/music/${review.slug}`,
    title: review.album.title,
    meta: review.album.artist,
    submeta: review.album.releaseDate
      ? String(new Date(review.album.releaseDate).getUTCFullYear())
      : undefined,
    imageUrl: review.coverImage || review.album.coverImage,
    score: Number(review.score),
    genres: review.album.genres.map((genre) => genre.name),
    excerpt: review.excerpt,
    tracks: review.tracks,
  }))

  const animeItems: CoverItem[] = animes.items.map((anime) => ({
    id: anime.id,
    href: `/anime/${anime.slug}`,
    title: anime.title,
    meta: anime.studio,
    submeta: anime.releaseDate ? String(new Date(anime.releaseDate).getUTCFullYear()) : undefined,
    imageUrl: anime.coverImage || anime.backgroundImage,
    score: Number(anime.score),
    genres: anime.genres.map((genre) => genre.name),
    excerpt: anime.excerpt,
  }))

  const movieItems: CoverItem[] = movies.items.map((movie) => ({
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
    imageUrl: movie.coverImage || movie.backgroundImage,
    score: Number(movie.score),
    genres: movie.genres.map((genre) => genre.name),
    excerpt: movie.excerpt,
  }))

  const collections: Collection[] = [
    {
      key: 'music',
      index: '01',
      label: 'MUSIC',
      hint: '专辑乐评',
      ratio: 1,
      items: musicItems,
    },
    {
      key: 'anime',
      index: '02',
      label: 'ANIME',
      hint: '动漫与番剧',
      ratio: 0.72,
      items: animeItems,
    },
    {
      key: 'movie',
      index: '03',
      label: 'MOVIE',
      hint: '电影与银幕',
      ratio: 0.72,
      items: movieItems,
    },
  ]

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-[1560px] flex-col px-5 pb-5 pt-20 sm:pb-7 sm:pt-24 md:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: 'MYSIDE', path: BASE },
        ])}
      />

      <ChromeBackdrop tone="ambient" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <MySideStage collections={collections} />
      </div>
    </div>
  )
}
