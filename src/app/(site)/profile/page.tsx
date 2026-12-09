import type { Metadata } from 'next'
import Link from 'next/link'

import { requireUser } from '@/lib/auth/session'
import { formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'

export const metadata: Metadata = {
  title: '个人主页',
  robots: { index: false, follow: false },
}

const ROLE_LABEL: Record<string, string> = {
  ADMIN: '管理员',
  EDITOR: '编辑',
  USER: '用户',
}

export default async function ProfilePage() {
  const user = await requireUser()

  const [comments, reviews] = await Promise.all([
    prisma.comment.findMany({
      where: { userId: user.userId },
      select: {
        id: true,
        content: true,
        createdAt: true,
        review: { select: { slug: true, title: true } },
        anime: { select: { slug: true, title: true } },
        movie: { select: { slug: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
    user.role === 'USER'
      ? Promise.resolve([])
      : prisma.review.findMany({
          where: { authorId: user.userId },
          select: { id: true, slug: true, title: true, publishedAt: true, status: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
  ])

  return (
    <div className="mx-auto max-w-[900px] px-5 py-12 md:px-8 md:py-16">
      <div className="rounded-2xl bg-signal-ink p-8 text-[#fbf9f5] md:p-10">
        <p className="text-[0.66rem] font-medium uppercase tracking-[0.24em] text-white/45">
          Profile
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium text-[#fbf9f5]">{user.username}</h1>

        <dl className="mt-7 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-white/40">邮箱</dt>
            <dd className="mt-1 break-all text-white/85">{user.email}</dd>
          </div>
          <div>
            <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-white/40">角色</dt>
            <dd className="mt-1 text-white/85">{ROLE_LABEL[user.role] ?? user.role}</dd>
          </div>
          <div>
            <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-white/40">评论</dt>
            <dd className="mt-1 font-display text-lg tabular-nums text-[#fbf9f5]">
              {comments.length}
            </dd>
          </div>
          {(user.role === 'ADMIN' || user.role === 'EDITOR') && (
            <div>
              <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-white/40">工作台</dt>
              <dd className="mt-1">
                <Link
                  href="/admin"
                  className="inline-block rounded-full border border-white/25 px-3 py-0.5 text-xs font-medium text-[#fbf9f5] transition-colors hover:bg-[#f5f3ee] hover:text-signal-ink"
                >
                  收藏后台 →
                </Link>
              </dd>
            </div>
          )}
        </dl>
      </div>

      <section className="mt-10 rounded-2xl border border-signal-border bg-signal-panel-soft p-6 md:p-8">
        <h2 className="signal-label">我的评论</h2>
        {comments.length === 0 ? (
          <p className="mt-4 text-sm text-signal-dim">还没有发表过评论。</p>
        ) : (
          <ul className="mt-4 divide-y divide-signal-border">
            {comments.map((comment) => {
              const target = comment.review
                ? { href: `/music/${comment.review.slug}`, label: comment.review.title }
                : comment.anime
                  ? { href: `/anime/${comment.anime.slug}`, label: comment.anime.title }
                  : comment.movie
                    ? { href: `/movie/${comment.movie.slug}`, label: comment.movie.title }
                    : null
              return (
                <li key={comment.id} className="py-4">
                  <div className="flex items-baseline gap-3">
                    {target ? (
                      <Link
                        href={target.href}
                        className="text-sm font-medium text-signal-ink hover:text-accent-terracotta"
                      >
                        {target.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-signal-dim">内容已删除</span>
                    )}
                    <time className="text-xs text-signal-dim">
                      {formatDateTime(comment.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-signal-muted">{comment.content}</p>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {reviews.length > 0 && (
        <section className="mt-8 rounded-2xl border border-signal-border bg-signal-panel-soft p-6 md:p-8">
          <h2 className="signal-label">我收藏的乐评</h2>
          <ul className="mt-4 divide-y divide-signal-border">
            {reviews.map((review) => (
              <li key={review.id} className="flex items-baseline justify-between py-3">
                <Link
                  href={`/music/${review.slug}`}
                  className="text-sm font-medium text-signal-ink hover:text-accent-terracotta"
                >
                  {review.title}
                </Link>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[0.64rem] font-medium ${
                    review.status === 'PUBLISHED'
                      ? 'bg-accent-pine/12 text-accent-pine'
                      : 'bg-signal-panel text-signal-muted'
                  }`}
                >
                  {review.status === 'PUBLISHED' ? '已发布' : '草稿'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
