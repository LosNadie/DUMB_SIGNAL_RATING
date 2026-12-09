import { Disc3, Film, Plus, Tv } from 'lucide-react'
import Link from 'next/link'

import { formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'

const QUICK_ADD = [
  {
    href: '/admin/reviews/new',
    title: '收藏一张专辑',
    hint: 'Last.fm 曲目拉取 + AI 乐评起草',
    rule: 'bg-accent-terracotta',
    dot: 'bg-accent-terracotta',
    Icon: Disc3,
  },
  {
    href: '/admin/anime/new',
    title: '收藏一部动漫',
    hint: 'AniList 番剧元数据自动回填',
    rule: 'bg-accent-slate',
    dot: 'bg-accent-slate',
    Icon: Tv,
  },
  {
    href: '/admin/movies/new',
    title: '收藏一部电影',
    hint: 'TMDB 海报、导演与演员导入',
    rule: 'bg-accent-pine',
    dot: 'bg-accent-pine',
    Icon: Film,
  },
]

export default async function AdminDashboardPage() {
  const [reviews, anime, movies, drafts, users, comments, latest] = await Promise.all([
    prisma.review.count(),
    prisma.anime.count(),
    prisma.movie.count(),
    prisma.review.count({ where: { status: 'DRAFT' } }),
    prisma.user.count(),
    prisma.comment.count(),
    prisma.review.findMany({
      select: { id: true, title: true, status: true, updatedAt: true, views: true },
      orderBy: { updatedAt: 'desc' },
      take: 6,
    }),
  ])

  const stats = [
    { label: '音乐乐评', value: reviews, href: '/admin/reviews', dot: 'bg-accent-terracotta' },
    { label: '动漫档案', value: anime, href: '/admin/anime', dot: 'bg-accent-slate' },
    { label: '电影笔记', value: movies, href: '/admin/movies', dot: 'bg-accent-pine' },
    { label: '乐评草稿', value: drafts, href: '/admin/reviews?status=DRAFT', dot: 'bg-accent-ochre' },
    { label: '用户', value: users, href: null, dot: 'bg-signal-ink' },
    { label: '评论', value: comments, href: null, dot: 'bg-signal-dim' },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-signal-border pb-6">
        <div>
          <p className="signal-label">Curator Studio</p>
          <h1 className="mt-1.5 font-display text-3xl font-medium text-signal-ink">快速收录与概览</h1>
        </div>
        <p className="text-sm text-signal-muted">一键入库喜欢的专辑、动漫与电影。</p>
      </div>

      <section className="mt-7 grid gap-4 md:grid-cols-3">
        {QUICK_ADD.map((item) => {
          const Icon = item.Icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-signal-ink/35 hover:shadow-md"
            >
              <div className={`h-[3px] w-full ${item.rule}`} />
              <div className="flex items-center justify-between gap-4 p-6">
                <div>
                  <div className="flex items-center gap-1.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-signal-dim">
                    <Plus className="size-3.5" />
                    <span>Quick Collect</span>
                  </div>
                  <p className="mt-2 font-display text-xl font-medium text-signal-ink group-hover:text-accent-terracotta">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-signal-muted">{item.hint}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-signal-border bg-signal-bg text-signal-ink transition-colors group-hover:bg-signal-ink group-hover:text-[#fbf9f5]">
                  <Icon className="size-5" />
                </span>
              </div>
            </Link>
          )
        })}
      </section>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => {
          const body = (
            <>
              <dt className="flex items-center gap-2 text-[0.66rem] font-medium uppercase tracking-[0.16em] text-signal-muted">
                <span className={`size-1.5 rounded-full ${stat.dot}`} />
                {stat.label}
              </dt>
              <dd className="mt-2 font-display text-3xl font-normal tabular-nums text-signal-ink">
                {stat.value}
              </dd>
            </>
          )
          return stat.href ? (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-xl border border-signal-border bg-signal-panel-soft p-4 transition-all hover:border-signal-ink/40"
            >
              {body}
            </Link>
          ) : (
            <div key={stat.label} className="rounded-xl border border-signal-border bg-signal-panel-soft p-4">
              {body}
            </div>
          )
        })}
      </dl>

      <section className="mt-10 rounded-2xl border border-signal-border bg-signal-panel-soft p-6 md:p-7">
        <div className="flex items-baseline justify-between">
          <h2 className="signal-label">最近更新的乐评</h2>
          <Link
            href="/admin/reviews/new"
            className="text-xs font-medium text-accent-terracotta hover:underline underline-offset-4"
          >
            + 新建乐评
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-signal-border">
          {latest.map((review) => (
            <li key={review.id}>
              <Link
                href={`/admin/reviews/${review.id}`}
                className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-accent-terracotta"
              >
                <span className="truncate text-sm font-medium text-signal-ink">{review.title}</span>
                <span className="flex shrink-0 items-center gap-4 text-xs text-signal-dim">
                  <span>{review.views} 浏览</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[0.64rem] font-medium ${
                      review.status === 'PUBLISHED'
                        ? 'bg-accent-pine/12 text-accent-pine'
                        : 'bg-signal-panel text-signal-muted'
                    }`}
                  >
                    {review.status === 'PUBLISHED' ? '已发布' : '草稿'}
                  </span>
                  <time>{formatDateTime(review.updatedAt)}</time>
                </span>
              </Link>
            </li>
          ))}
          {latest.length === 0 && (
            <li className="py-6 text-sm text-signal-dim">还没有内容。</li>
          )}
        </ul>
      </section>
    </div>
  )
}
