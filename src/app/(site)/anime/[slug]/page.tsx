import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { CoverCard } from '@/components/catalog/cover-card'
import { CommentSection } from '@/components/detail/comment-section'
import { DetailHero } from '@/components/detail/detail-hero'
import { Prose } from '@/components/detail/prose'
import { ViewTracker } from '@/components/detail/view-tracker'
import { JsonLd } from '@/components/seo/json-ld'
import { getCurrentUser } from '@/lib/auth/session'
import { getAnimeById, getAnimeBySlug, listRelatedAnime } from '@/lib/data/anime'
import { listComments } from '@/lib/data/comments'
import { formatDate, formatViews } from '@/lib/format'
import { animeJsonLd, breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, contentTitle } from '@/lib/seo/metadata'
import { isNumericId } from '@/lib/slug'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function resolveAnime(rawSlug: string) {
  const decoded = decodeURIComponent(rawSlug)
  if (isNumericId(decoded)) {
    return { anime: await getAnimeById(Number(decoded)), legacyId: true }
  }
  return { anime: await getAnimeBySlug(decoded), legacyId: false }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { anime } = await resolveAnime(slug)
  if (!anime) return { title: '动漫不存在', robots: { index: false, follow: false } }

  return buildMetadata({
    title: contentTitle(anime.title, anime.studio),
    description: anime.excerpt,
    path: `/anime/${anime.slug}`,
    image: anime.coverImage || anime.backgroundImage,
    type: 'article',
    publishedTime: anime.publishedAt,
    modifiedTime: anime.updatedAt,
    keywords: [anime.title, anime.studio, ...anime.genres.map((genre) => genre.name), '动漫'],
  })
}

export default async function AnimeDetailPage({ params }: PageProps) {
  const { slug } = await params
  const { anime, legacyId } = await resolveAnime(slug)
  if (!anime) notFound()
  if (legacyId) permanentRedirect(`/anime/${anime.slug}`)

  const [comments, user, related] = await Promise.all([
    listComments('ANIME', anime.id),
    getCurrentUser(),
    listRelatedAnime(anime.id, 3),
  ])
  const path = `/anime/${anime.slug}`
  const description = anime.excerpt ?? ''

  return (
    <>
      <JsonLd
        data={[
          animeJsonLd({
            title: anime.title,
            path,
            description,
            score: Number(anime.score),
            image: anime.coverImage || anime.backgroundImage,
            studio: anime.studio,
            releaseDate: anime.releaseDate,
            genres: anime.genres.map((genre) => genre.name),
            publishedAt: anime.publishedAt,
          }),
          breadcrumbJsonLd([
            { name: '首页', path: '/' },
            { name: '动漫', path: '/myside#anime' },
            { name: anime.title, path },
          ]),
        ]}
      />
      <ViewTracker type="anime" id={anime.id} />

      <DetailHero
        accent="anime"
        aspect="portrait"
        backHref="/myside#anime"
        backLabel="返回动漫与番剧"
        title={anime.title}
        subtitle={anime.studio}
        score={Number(anime.score)}
        imageUrl={anime.coverImage}
        backgroundImage={anime.backgroundImage || anime.coverImage}
        genres={anime.genres.map((genre) => genre.name)}
        facts={[
          {
            label: '首播年份',
            value: anime.releaseDate ? formatDate(anime.releaseDate).slice(0, 4) : '未知',
          },
          { label: '制作公司', value: anime.studio },
          { label: '发布日期', value: anime.publishedAt ? formatDate(anime.publishedAt) : '未知' },
          { label: '阅读次数', value: formatViews(anime.views) },
          { label: '撰文', value: anime.author.username },
        ]}
      />

      <article className="mx-auto max-w-[780px] px-5 py-12 md:px-8 md:py-16">
        <Prose html={anime.contentHtml} />
        <CommentSection
          targetType="ANIME"
          targetId={anime.id}
          path={path}
          comments={comments}
          user={user}
        />
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1140px] border-t border-white/10 px-5 py-14 md:px-8 md:py-18">
          <h2 className="font-display text-2xl font-medium text-[#f5f3ee]">更多动漫档案</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:gap-x-7">
            {related.map((item) => (
              <CoverCard
                key={item.id}
                accent="anime"
                aspect="portrait"
                href={`/anime/${item.slug}`}
                title={item.title}
                meta={item.studio}
                submeta={
                  item.releaseDate
                    ? String(new Date(item.releaseDate).getUTCFullYear())
                    : undefined
                }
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
