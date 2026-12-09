import type { Metadata } from 'next'
import Link from 'next/link'

import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildMetadata({
  title: '关于',
  description:
    'DUMB SIGNAL 是一个专注音乐、动漫与电影的个人影音档案馆：克制地记录喜欢的作品，自由扩展更多个人角落。',
  path: '/about',
  keywords: ['关于 DUMB SIGNAL', '个人网站', '乐评网站', '影评', '动漫评论'],
})

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[900px] px-5 py-14 md:px-8 md:py-20">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '关于', path: '/about' },
        ])}
      />

      <div className="rounded-2xl border border-signal-border bg-signal-panel-soft p-8 md:p-12">
        <p className="signal-label">DUMB SIGNAL / ABOUT</p>
        <h1 className="mt-4 font-display text-4xl font-medium leading-tight text-signal-ink md:text-5xl">
          记录值得再次
          <br />
          播放与观看的作品。
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-[1.85] text-signal-muted">
          DUMB SIGNAL 是我的私人影音档案馆 —— 用来收藏反复回听的专辑、难以忘怀的动漫与电影，并留下克制而诚实的个人注记。
        </p>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft">
          <div className="h-[3px] w-full bg-accent-terracotta" />
          <div className="p-6">
            <p className="text-[0.64rem] font-medium uppercase tracking-[0.2em] text-signal-dim">
              01 · MUSIC
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-signal-ink">专辑与乐评</h2>
            <p className="mt-2 text-sm leading-relaxed text-signal-muted">
              以专辑为单位记录编曲、氛围与曲目表，支持 Last.fm 数据拉取与 AI 辅助起草。
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft">
          <div className="h-[3px] w-full bg-accent-slate" />
          <div className="p-6">
            <p className="text-[0.64rem] font-medium uppercase tracking-[0.2em] text-signal-dim">
              02 · ANIME
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-signal-ink">动漫档案</h2>
            <p className="mt-2 text-sm leading-relaxed text-signal-muted">
              关注演出、作画与情绪落点，支持 AniList 元数据一键导入。
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft">
          <div className="h-[3px] w-full bg-accent-pine" />
          <div className="p-6">
            <p className="text-[0.64rem] font-medium uppercase tracking-[0.2em] text-signal-dim">
              03 · MOVIE
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-signal-ink">电影笔记</h2>
            <p className="mt-2 text-sm leading-relaxed text-signal-muted">
              从作者电影到类型片，结合 TMDB 资料留存观影后的记忆切片。
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-signal-border bg-signal-panel p-7 md:p-9">
        <h2 className="font-display text-2xl font-medium text-signal-ink">架构与扩展性</h2>
        <p className="mt-3 text-sm leading-[1.85] text-signal-muted">
          本站基于 Next.js 15（App Router）+ PostgreSQL + Prisma 全栈构建，移除了早期笨重的 3D 与视频依赖，所有页面服务端直出，追求轻快响应与印刷画册般的阅读体验。未来可按同一模块结构继续扩展书单、游戏、播客、随笔或年度精选等个人栏目。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full bg-signal-ink px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-[#2b2926]"
          >
            ← 返回首页
          </Link>
          <Link
            href="/music"
            className="rounded-full border border-signal-ink/20 bg-signal-panel-soft px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-signal-ink transition-colors hover:border-signal-ink"
          >
            逛逛档案
          </Link>
        </div>
      </section>
    </div>
  )
}
