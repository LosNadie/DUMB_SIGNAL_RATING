import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { CoverCard } from '@/components/catalog/cover-card'
import { CommentSection } from '@/components/detail/comment-section'
import { DetailHero } from '@/components/detail/detail-hero'
import { Prose } from '@/components/detail/prose'
import { ViewTracker } from '@/components/detail/view-tracker'
import { JsonLd } from '@/components/seo/json-ld'
import { getCurrentUser } from '@/lib/auth/session'
import { listComments } from '@/lib/data/comments'
import { getMovieById, getMovieBySlug, listRelatedMovies } from '@/lib/data/movies'
import { formatDate, formatViews } from '@/lib/format'
import { breadcrumbJsonLd, movieJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, contentTitle } from '@/lib/seo/metadata'
import { isNumericId } from '@/lib/slug'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function resolveMovie(rawSlug: string) {
  const decoded = decodeURIComponent(rawSlug)
  if (isNumericId(decoded)) {
    return { movie: await getMovieById(Number(decoded)), legacyId: true }
  }
  return { movie: await getMovieBySlug(decoded), legacyId: false }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { movie } = await resolveMovie(slug)
  if (!movie) return { title: '电影不存在', robots: { index: false, follow: false } }

  return buildMetadata({
    title: contentTitle(movie.title, movie.director),
    description: movie.excerpt,
    path: `/movie/${movie.slug}`,
    image: movie.coverImage || movie.backgroundImage,
    type: 'article',
    publishedTime: movie.publishedAt,
    modifiedTime: movie.updatedAt,
    keywords: [
      movie.title,
      movie.director,
      ...movie.genres.map((genre) => genre.name),
      '电影',
      '影评',
    ],
  })
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { slug } = await params
  const { movie, legacyId } = await resolveMovie(slug)
  if (!movie) notFound()
  if (legacyId) permanentRedirect(`/movie/${movie.slug}`)

  const [comments, user, related] = await Promise.all([
    listComments('MOVIE', movie.id),
    getCurrentUser(),
    listRelatedMovies(movie.id, 3),
  ])
  const path = `/movie/${movie.slug}`
  const description = movie.excerpt ?? ''

  return (
    <>
      <JsonLd
        data={[
          movieJsonLd({
            title: movie.title,
            path,
            description,
            score: Number(movie.score),
            image: movie.coverImage || movie.backgroundImage,
            director: movie.director,
            actors: movie.actors,
            releaseDate: movie.releaseDate,
            genres: movie.genres.map((genre) => genre.name),
            publishedAt: movie.publishedAt,
          }),
          breadcrumbJsonLd([
            { name: '首页', path: '/' },
            { name: '电影', path: '/myside#movie' },
            { name: movie.title, path },
          ]),
        ]}
      />
      <ViewTracker type="movie" id={movie.id} />

      <DetailHero
        accent="movie"
        aspect="poster"
        backHref="/myside#movie"
        backLabel="返回电影与银幕"
        title={movie.title}
        subtitle={movie.director}
        score={Number(movie.score)}
        imageUrl={movie.coverImage}
        backgroundImage={movie.backgroundImage || movie.coverImage}
        genres={movie.genres.map((genre) => genre.name)}
        facts={[
          {
            label: '上映年份',
            value: movie.releaseDate ? formatDate(movie.releaseDate).slice(0, 4) : '未知',
          },
          { label: '导演', value: movie.director },
          { label: '制片地区', value: movie.region || '未知' },
          { label: '主演', value: movie.actors.slice(0, 3).join(' / ') || '未知' },
          { label: '发布日期', value: movie.publishedAt ? formatDate(movie.publishedAt) : '未知' },
          { label: '阅读次数', value: formatViews(movie.views) },
        ]}
      />

      <article className="mx-auto max-w-[780px] px-5 py-12 md:px-8 md:py-16">
        <Prose html={movie.contentHtml} />
        <CommentSection
          targetType="MOVIE"
          targetId={movie.id}
          path={path}
          comments={comments}
          user={user}
        />
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1140px] border-t border-white/10 px-5 py-14 md:px-8 md:py-18">
          <h2 className="font-display text-2xl font-medium text-[#f5f3ee]">更多银幕笔记</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:gap-x-7">
            {related.map((item) => (
              <CoverCard
                key={item.id}
                accent="movie"
                aspect="poster"
                href={`/movie/${item.slug}`}
                title={item.title}
                meta={item.director}
                submeta={[
                  item.region,
                  item.releaseDate ? String(new Date(item.releaseDate).getUTCFullYear()) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                imageUrl={item.coverImage || item.backgroundImage}
                score={Number(item.score)}
                genres={item.genres.map((genre) => genre.name)}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
