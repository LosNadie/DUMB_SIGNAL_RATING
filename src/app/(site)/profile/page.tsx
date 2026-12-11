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
    <div className="mx-auto max-w-[900px] px-5 pb-20 pt-10 md:px-8 md:pt-14">
      <div className="chrome-panel rounded-2xl p-8 md:p-10">
        <h1 className="chrome-text font-display text-4xl font-medium">{user.username}</h1>

        <dl className="mt-7 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[0.8125rem] text-[#7e8490]">邮箱</dt>
            <dd className="mt-1 break-all text-[#eef1f6]">{user.email}</dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-[#7e8490]">角色</dt>
            <dd className="mt-1 text-[#eef1f6]">{ROLE_LABEL[user.role] ?? user.role}</dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-[#7e8490]">评论</dt>
            <dd className="mt-1 font-display text-lg tabular-nums text-[#eef1f6]">
              {comments.length}
            </dd>
          </div>
          {(user.role === 'ADMIN' || user.role === 'EDITOR') && (
            <div>
              <dt className="text-[0.8125rem] text-[#7e8490]">工作台</dt>
              <dd className="mt-1">
                <Link
                  href="/admin"
                  className="chrome-control inline-block rounded-full px-3.5 py-1 text-[0.8125rem] font-medium text-[#eef1f6] transition-[border-color,color] duration-200 hover:border-white/45 hover:text-white"
                >
                  收藏后台 →
                </Link>
              </dd>
            </div>
          )}
        </dl>
      </div>

      <section className="chrome-panel mt-8 rounded-2xl p-6 md:p-8">
        <h2 className="font-display text-xl font-medium text-[#eef1f6]">我的评论</h2>
        {comments.length === 0 ? (
          <p className="mt-4 text-[0.9375rem] text-[#8d939f]">还没有发表过评论。</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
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
                        className="text-[0.9375rem] font-medium text-[#eef1f6] transition-colors duration-200 hover:text-white"
                      >
                        {target.label}
                      </Link>
                    ) : (
                      <span className="text-[0.9375rem] text-[#7c828f]">内容已删除</span>
                    )}
                    <time className="text-[0.8125rem] text-[#7c828f]">
                      {formatDateTime(comment.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[0.9375rem] text-[#9ca2ae]">
                    {comment.content}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {reviews.length > 0 && (
        <section className="chrome-panel mt-8 rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-medium text-[#eef1f6]">我收藏的乐评</h2>
          <ul className="mt-4 divide-y divide-white/10">
            {reviews.map((review) => (
              <li key={review.id} className="flex items-baseline justify-between py-3.5">
                <Link
                  href={`/music/${review.slug}`}
                  className="text-[0.9375rem] font-medium text-[#eef1f6] transition-colors duration-200 hover:text-white"
                >
                  {review.title}
                </Link>
                <span className="text-[0.8125rem] text-[#9ca2ae]">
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
