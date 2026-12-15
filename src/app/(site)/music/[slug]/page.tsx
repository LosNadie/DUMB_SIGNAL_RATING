import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { CoverCard } from '@/components/catalog/cover-card'
import { CommentSection } from '@/components/detail/comment-section'
import { DetailHero } from '@/components/detail/detail-hero'
import { Prose } from '@/components/detail/prose'
import { TrackList } from '@/components/detail/track-list'
import { ViewTracker } from '@/components/detail/view-tracker'
import { JsonLd } from '@/components/seo/json-ld'
import { getCurrentUser } from '@/lib/auth/session'
import { listComments } from '@/lib/data/comments'
import { getReviewById, getReviewBySlug, listRelatedReviews } from '@/lib/data/reviews'
import { formatDate, formatViews } from '@/lib/format'
import { breadcrumbJsonLd, reviewJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, contentTitle } from '@/lib/seo/metadata'
import { isNumericId } from '@/lib/slug'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function resolveReview(rawSlug: string) {
  const decoded = decodeURIComponent(rawSlug)
  if (isNumericId(decoded)) {
    const byId = await getReviewById(Number(decoded))
    return { review: byId, legacyId: true }
  }
  return { review: await getReviewBySlug(decoded), legacyId: false }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { review } = await resolveReview(slug)
  if (!review) {
    return { title: '乐评不存在', robots: { index: false, follow: false } }
  }

  return buildMetadata({
    title: contentTitle(review.album.title, review.album.artist),
    description: review.excerpt,
    path: `/music/${review.slug}`,
    image: review.coverImage || review.album.coverImage,
    type: 'article',
    publishedTime: review.publishedAt,
    modifiedTime: review.updatedAt,
    keywords: [
      review.album.title,
      review.album.artist,
      ...review.album.genres.map((genre) => genre.name),
      '乐评',
    ],
  })
}

export default async function ReviewDetailPage({ params }: PageProps) {
  const { slug } = await params
  const { review, legacyId } = await resolveReview(slug)

  if (!review) notFound()
  if (legacyId) permanentRedirect(`/music/${review.slug}`)

  const [comments, user, related] = await Promise.all([
    listComments('REVIEW', review.id),
    getCurrentUser(),
    listRelatedReviews(review.id, 3),
  ])

  const path = `/music/${review.slug}`
  const description = review.excerpt ?? ''

  return (
    <>
      <JsonLd
        data={[
          reviewJsonLd({
            title: review.album.title,
            path,
            description,
            score: Number(review.score),
            image: review.coverImage || review.album.coverImage,
            publishedAt: review.publishedAt,
            authorName: review.author.username,
            album: {
              title: review.album.title,
              artist: review.album.artist,
              releaseDate: review.album.releaseDate,
              genres: review.album.genres.map((genre) => genre.name),
            },
          }),
          breadcrumbJsonLd([
            { name: '首页', path: '/' },
            { name: '音乐乐评', path: '/myside#music' },
            { name: review.album.title, path },
          ]),
        ]}
      />
      <ViewTracker type="review" id={review.id} />

      <DetailHero
        accent="music"
        aspect="square"
        backHref="/myside#music"
        backLabel="返回音乐与专辑"
        title={review.album.title}
        subtitle={review.album.artist}
        score={Number(review.score)}
        imageUrl={review.coverImage || review.album.coverImage}
        backgroundImage={review.backgroundImage || review.coverImage || review.album.coverImage}
        genres={review.album.genres.map((genre) => genre.name)}
        facts={[
          {
            label: '发行年份',
            value: review.album.releaseDate
              ? formatDate(review.album.releaseDate).slice(0, 4)
              : '未知',
          },
          { label: '厂牌', value: review.album.label || '独立发行' },
          { label: '收录曲目', value: review.tracks.length ? `${review.tracks.length} 首` : '未知' },
          { label: '发布日期', value: review.publishedAt ? formatDate(review.publishedAt) : '未知' },
          { label: '阅读次数', value: formatViews(review.views) },
          { label: '撰文', value: review.author.username },
        ]}
      />

      <article className="mx-auto max-w-[780px] px-5 py-12 md:px-8 md:py-16">
        <Prose html={review.contentHtml} />
        <TrackList tracks={review.tracks} mvUrl={review.mvUrl} />
        <CommentSection
          targetType="REVIEW"
          targetId={review.id}
          path={path}
          comments={comments}
          user={user}
        />
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1140px] border-t border-white/10 px-5 py-14 md:px-8 md:py-18">
          <h2 className="font-display text-2xl font-medium text-[#f5f3ee]">更多专辑乐评</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:gap-x-7">
            {related.map((item) => (
              <CoverCard
                key={item.id}
                accent="music"
                aspect="square"
                href={`/music/${item.slug}`}
                title={item.album.title}
                meta={item.album.artist}
                submeta={
                  item.album.releaseDate
                    ? String(new Date(item.album.releaseDate).getUTCFullYear())
                    : undefined
                }
                imageUrl={item.coverImage || item.album.coverImage}
                score={Number(item.score)}
                genres={item.album.genres.map((genre) => genre.name)}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
