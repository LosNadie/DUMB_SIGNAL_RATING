import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { PixelMarqueeHero } from '@/components/home/pixel-marquee-hero'
import { JsonLd } from '@/components/seo/json-ld'
import { getCurrentUser } from '@/lib/auth/session'
import { getHomeData, type FeaturedCategory } from '@/lib/data/home'
import { resolveImageUrl } from '@/lib/images'
import { websiteJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, SITE_DESCRIPTION, SITE_TAGLINE } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildMetadata({
  title: `${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  path: '/',
  keywords: ['个人网站', '乐评', '动漫', '电影', '影音档案', 'DUMB SIGNAL'],
})

const INDEX_SECTIONS = [
  {
    key: 'music' as const,
    num: '01',
    href: '/music',
    quickAdd: '/admin/reviews/new',
    en: 'MUSIC / ALBUMS',
    title: '专辑与乐评',
    description: '反复回听的唱片、深夜耳机里的编曲层次与私人听觉笔记。',
    ruleClass: 'bg-accent-terracotta',
    dotClass: 'bg-accent-terracotta',
    accentText: 'text-accent-terracotta',
  },
  {
    key: 'anime' as const,
    num: '02',
    href: '/anime',
    quickAdd: '/admin/anime/new',
    en: 'ANIME / SERIES',
    title: '动漫与番剧',
    description: '作画、分镜、配乐，以及故事落幕后依然停留在心里的余温。',
    ruleClass: 'bg-accent-slate',
    dotClass: 'bg-accent-slate',
    accentText: 'text-accent-slate',
  },
  {
    key: 'movie' as const,
    num: '03',
    href: '/movie',
    quickAdd: '/admin/movies/new',
    en: 'MOVIE / CINEMA',
    title: '电影与银幕',
    description: '两小时的另一种时间，从作者电影到类型片的私人观影坐标。',
    ruleClass: 'bg-accent-pine',
    dotClass: 'bg-accent-pine',
    accentText: 'text-accent-pine',
  },
]

const DOT_BY_CATEGORY: Record<FeaturedCategory, string> = {
  MUSIC: 'bg-accent-terracotta',
  ANIME: 'bg-accent-slate',
  MOVIE: 'bg-accent-pine',
}

export default async function HomePage() {
  const [{ featured, latestByCategory, counts }, user] = await Promise.all([
    getHomeData(),
    getCurrentUser(),
  ])
  const isCurator = user?.role === 'ADMIN' || user?.role === 'EDITOR'
  const totalCount = counts.music + counts.anime + counts.movie
  const spotlight = featured.slice(0, 8)

  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* ====================================================================
          BAND 1 — Museum Gallery Hero on Warm Alabaster Grid
          with Imageory-inspired Pixel-Dissolve Cover Marquee
         ==================================================================== */}
      <section className="signal-grid-bg relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-signal-border">
        <div className="mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-5 pb-8 pt-14 text-center md:px-8 md:pt-20">
          <div className="signal-word-reveal inline-flex items-center gap-2.5 rounded-full border border-signal-border bg-signal-panel-soft/90 px-4 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-signal-muted">
            <span className="size-1.5 rounded-full bg-accent-terracotta" />
            <span>Personal Archive</span>
            <span className="text-signal-border">·</span>
            <span className="tabular-nums text-signal-ink">{totalCount} Entries</span>
          </div>

          <h1 className="mt-7 max-w-4xl font-display text-[2.35rem] font-medium leading-[1.14] tracking-[-0.025em] text-signal-ink sm:text-5xl md:text-[3.85rem]">
            <span className="signal-word-reveal inline-block [animation-delay:40ms]">收藏</span>
            <span className="signal-word-reveal inline-block [animation-delay:110ms]">声音、</span>
            <span className="signal-word-reveal inline-block [animation-delay:180ms]">画面</span>
            <span className="signal-word-reveal inline-block [animation-delay:240ms]">与</span>
            <span className="signal-word-reveal inline-block whitespace-nowrap [animation-delay:300ms]">
              好故事
              <span className="text-accent-terracotta">。</span>
            </span>
          </h1>

          <p className="signal-word-reveal mt-5 max-w-xl text-[15px] leading-[1.85] text-signal-muted [animation-delay:260ms] sm:text-base">
            我的私人影音档案馆 —— 收录反复回听的专辑、难以忘怀的动漫与电影，用安静的版面与真诚的注记留存每一次共振。
          </p>

          <div className="signal-word-reveal mt-9 flex flex-wrap items-center justify-center gap-3 [animation-delay:360ms]">
            <a
              href="#archive-index"
              className="signal-pill-primary inline-flex min-h-11 items-center gap-2.5 rounded-full px-7 text-xs font-medium uppercase tracking-[0.18em] text-[#fbf9f5] transition-all hover:brightness-115 active:scale-[0.98]"
            >
              <span>进入档案馆</span>
              <ArrowDown className="size-3.5" />
            </a>

            {isCurator ? (
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-signal-ink/20 bg-signal-panel-soft px-7 text-xs font-medium uppercase tracking-[0.16em] text-signal-ink transition-colors hover:border-signal-ink hover:bg-signal-ink hover:text-[#fbf9f5]"
              >
                <Plus className="size-3.5" />
                <span>收录新作品</span>
              </Link>
            ) : (
              <Link
                href="/music"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-signal-border bg-signal-panel-soft/90 px-7 text-xs font-medium uppercase tracking-[0.16em] text-signal-ink transition-colors hover:border-signal-ink"
              >
                <span>浏览乐评</span>
                <ArrowUpRight className="size-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Full-Bleed Canvas Pixel-Dissolve Marquee */}
        <div className="relative w-full shrink-0 pb-6 pt-2">
          <PixelMarqueeHero items={featured} />
          <p className="mt-1.5 text-center text-[0.64rem] uppercase tracking-[0.22em] text-signal-dim">
            Hover to pause · Click any cover to read
          </p>
        </div>
      </section>

      {/* ====================================================================
          BAND 2 — Architectural Archive Index Trio (Linen Monograph Cards)
         ==================================================================== */}
      <section id="archive-index" className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-28">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-signal-border pb-6">
          <div>
            <p className="signal-label">Index · 01 — 03</p>
            <h2 className="mt-2 font-display text-3xl font-medium text-signal-ink md:text-4xl">
              三大媒介目录
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-signal-muted">
            没有算法推荐，只有按时间沉淀下来的私人索引与长期偏爱。
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {INDEX_SECTIONS.map((section) => {
            const latest = latestByCategory[section.key]
            return (
              <div
                key={section.key}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft transition-all duration-300 hover:-translate-y-1 hover:border-signal-ink/35 hover:shadow-[0_20px_50px_-24px_rgba(21,20,18,0.18)]"
              >
                {/* Whisper-thin mineral pigment top accent line */}
                <div className={`h-[3px] w-full ${section.ruleClass}`} />

                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-4xl font-normal tracking-tight text-signal-ink/20 transition-colors group-hover:text-signal-ink/40">
                        {section.num}
                      </span>
                      <span className="inline-flex items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-signal-dim">
                        <span className={`size-1.5 rounded-full ${section.dotClass}`} />
                        <span className="tabular-nums text-signal-ink">{counts[section.key]}</span>
                        <span>件收录</span>
                      </span>
                    </div>

                    <Link href={section.href} className="mt-6 block">
                      <p className="text-[0.65rem] font-medium uppercase tracking-[0.22em] text-signal-dim">
                        {section.en}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-medium text-signal-ink transition-colors group-hover:text-accent-terracotta">
                        {section.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-signal-muted">
                        {section.description}
                      </p>
                    </Link>
                  </div>

                  <div className="mt-8 border-t border-signal-border pt-5">
                    {latest ? (
                      <Link
                        href={latest.path}
                        className="flex items-center gap-3.5 rounded-xl bg-signal-bg/80 p-2.5 transition-colors hover:bg-signal-panel"
                      >
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-signal-border bg-signal-panel">
                          <Image
                            src={resolveImageUrl(latest.imageUrl)}
                            alt={latest.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.62rem] font-medium uppercase tracking-[0.16em] text-signal-dim">
                            Latest · <span className="tabular-nums text-signal-ink">{latest.score.toFixed(1)}</span>
                          </p>
                          <p className="mt-0.5 truncate font-display text-base font-medium text-signal-ink">
                            {latest.title}
                          </p>
                          <p className="truncate text-xs text-signal-muted">{latest.meta}</p>
                        </div>
                        <ArrowUpRight className="mr-1 size-4 shrink-0 text-signal-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal-ink" />
                      </Link>
                    ) : (
                      <p className="text-xs text-signal-dim">等待第一件收录…</p>
                    )}

                    <div className="mt-5 flex items-center justify-between">
                      <Link
                        href={section.href}
                        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-signal-ink transition-colors hover:text-accent-terracotta"
                      >
                        浏览全部
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                      {isCurator && (
                        <Link
                          href={section.quickAdd}
                          className={`text-xs font-medium transition-opacity hover:opacity-75 ${section.accentText}`}
                        >
                          + 收录
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ====================================================================
          BAND 3 — Dark Espresso-Charcoal Exhibition Room (#151412)
          Covers shine like illuminated gallery photographs
         ==================================================================== */}
      <section className="signal-dark-grid-bg bg-signal-ink py-20 text-[#f5f3ee] md:py-28">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-white/45">
                Exhibition · Recent Acquisitions
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium text-[#fbf9f5] md:text-4xl">
                最近收录的信号
              </h2>
            </div>
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 px-4 py-2 text-xs font-medium tracking-[0.12em] text-white/80 transition-colors hover:border-white/50 hover:text-[#fbf9f5]"
            >
              跨分类检索
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {spotlight.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-14 text-center text-sm text-white/50">
              还没有发布的收录。
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {spotlight.map((item) => (
                <Link
                  key={`${item.category}-${item.id}`}
                  href={item.path}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-signal-ink-soft transition-all duration-500 group-hover:-translate-y-1 group-hover:border-white/30 group-hover:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.85)]">
                    <Image
                      src={resolveImageUrl(item.imageUrl)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute right-2.5 top-2.5 rounded-md border border-white/15 bg-signal-ink/75 px-2 py-0.5 font-display text-xs tabular-nums text-[#fbf9f5] backdrop-blur-md">
                      {item.score.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-2 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/45">
                      <span className={`size-1.5 rounded-full ${DOT_BY_CATEGORY[item.category]}`} />
                      <span>{item.category}</span>
                    </div>
                    <h3 className="mt-1.5 line-clamp-2 font-display text-[1.05rem] font-medium leading-snug text-[#fbf9f5] transition-colors group-hover:text-[#dcd4c6]">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-white/55">{item.meta}</p>
                    {item.genres.length > 0 && (
                      <p className="mt-2 text-[0.66rem] tracking-[0.08em] text-white/35">
                        {item.genres.join(' · ')}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          BAND 4 — Personal Curation Desk & Modular Archive Ledger
         ==================================================================== */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Warm Stone Curation Desk */}
          <div className="flex flex-col justify-between rounded-2xl border border-signal-border bg-signal-panel p-8 md:p-11">
            <div>
              <p className="signal-label">Curator&apos;s Desk · 私人工作台</p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-snug text-signal-ink md:text-[2.15rem]">
                随时记下心动的唱片、番剧与电影。
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-[1.85] text-signal-muted">
                内置 Last.fm、AniList 与 TMDB 资料拉取以及 AI 起草辅助。听完一张好专辑或看完一部电影，几秒即可自动补全曲目、海报与年份，让个人收藏变成一件轻盈的事。
              </p>
            </div>

            <div className="mt-9 flex flex-wrap gap-2.5">
              <Link
                href={isCurator ? '/admin/reviews/new' : '/login?next=/admin/reviews/new'}
                className="inline-flex items-center gap-2 rounded-full bg-signal-ink px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-[#fbf9f5] transition-colors hover:bg-accent-terracotta"
              >
                <span className="size-1.5 rounded-full bg-accent-terracotta" />
                收藏专辑
              </Link>
              <Link
                href={isCurator ? '/admin/anime/new' : '/login?next=/admin/anime/new'}
                className="inline-flex items-center gap-2 rounded-full border border-signal-ink/20 bg-signal-panel-soft px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-signal-ink transition-colors hover:border-signal-ink"
              >
                <span className="size-1.5 rounded-full bg-accent-slate" />
                收藏动漫
              </Link>
              <Link
                href={isCurator ? '/admin/movies/new' : '/login?next=/admin/movies/new'}
                className="inline-flex items-center gap-2 rounded-full border border-signal-ink/20 bg-signal-panel-soft px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-signal-ink transition-colors hover:border-signal-ink"
              >
                <span className="size-1.5 rounded-full bg-accent-pine" />
                收藏电影
              </Link>
            </div>
          </div>

          {/* Modular Archive Ledger */}
          <div className="flex flex-col justify-between rounded-2xl border border-signal-border bg-signal-panel-soft p-8 md:p-11">
            <div>
              <p className="signal-label">Archive Ledger · 模块扩展</p>
              <h3 className="mt-3 font-display text-2xl font-medium text-signal-ink">
                持续生长的个人空间
              </h3>
              <dl className="mt-6 divide-y divide-signal-border border-y border-signal-border text-sm">
                <div className="flex items-center justify-between py-3.5">
                  <dt className="font-medium text-signal-ink">音乐 · 动漫 · 电影档案</dt>
                  <dd className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-accent-pine">
                    Active
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-signal-muted">年度精选 / 主题片单与歌单</dt>
                  <dd className="text-[0.66rem] uppercase tracking-[0.18em] text-signal-dim">
                    Next
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-signal-muted">书籍 · 游戏 · 随笔剪藏</dt>
                  <dd className="text-[0.66rem] uppercase tracking-[0.18em] text-signal-dim">
                    Planned
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <Link
                href="/about"
                className="text-xs font-medium uppercase tracking-[0.16em] text-signal-ink underline decoration-signal-ink/30 underline-offset-4 transition-colors hover:decoration-accent-terracotta hover:text-accent-terracotta"
              >
                关于这个站点
              </Link>
              <Link
                href="/search"
                className="text-xs text-signal-muted transition-colors hover:text-signal-ink"
              >
                全部检索 →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
