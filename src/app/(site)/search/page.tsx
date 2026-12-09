import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { JsonLd } from '@/components/seo/json-ld'
import { parseSearchQuery, searchContent, type SearchType } from '@/lib/data/search'
import { resolveImageUrl } from '@/lib/images'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = {
  ...buildMetadata({
    title: '搜索',
    description: '在 DUMB SIGNAL 的音乐乐评、动漫与电影中搜索。',
    path: '/search',
    noindex: true,
  }),
  robots: { index: false, follow: true },
}

const TYPES: { value: SearchType; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'music', label: '音乐' },
  { value: 'anime', label: '动漫' },
  { value: 'movie', label: '电影' },
]

const TYPE_META: Record<string, { label: string; dot: string }> = {
  music: { label: 'MUSIC', dot: 'bg-accent-terracotta' },
  anime: { label: 'ANIME', dot: 'bg-accent-slate' },
  movie: { label: 'MOVIE', dot: 'bg-accent-pine' },
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const { q, type } = parseSearchQuery(params)
  const results = await searchContent(q, type)

  return (
    <div className="mx-auto max-w-[980px] px-5 py-12 md:px-8 md:py-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '搜索', path: '/search' },
        ])}
      />

      <div className="rounded-2xl border border-white/10 bg-signal-ink p-7 text-[#fbf9f5] md:p-10">
        <p className="text-[0.66rem] font-medium uppercase tracking-[0.24em] text-white/45">
          Search Archive
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-[#fbf9f5] md:text-4xl">
          跨分类检索
        </h1>
        <p className="mt-2 text-sm text-white/60">在专辑、动漫与电影档案中快速查找。</p>

        <form method="get" action="/search" className="mt-7">
          <div className="flex gap-2.5">
            <label htmlFor="search-q" className="sr-only">
              搜索关键词
            </label>
            <input
              id="search-q"
              name="q"
              defaultValue={q}
              autoFocus
              placeholder="艺人、专辑、番剧、导演、演员…"
              className="h-12 flex-1 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm text-[#fbf9f5] placeholder:text-white/40 focus:border-white/50 focus:bg-white/10 focus:outline-none"
            />
            <button
              type="submit"
              className="h-12 cursor-pointer rounded-xl bg-[#f5f3ee] px-6 text-xs font-medium uppercase tracking-[0.18em] text-signal-ink transition-colors hover:bg-white"
            >
              搜索
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {TYPES.map((item) => (
              <label
                key={item.value}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-[0.08em] transition-colors ${
                  type === item.value
                    ? 'border-[#f5f3ee] bg-[#f5f3ee] text-signal-ink'
                    : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={item.value}
                  defaultChecked={type === item.value}
                  className="sr-only"
                />
                {item.label}
              </label>
            ))}
            <noscript>
              <button
                type="submit"
                className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white"
              >
                应用类型
              </button>
            </noscript>
          </div>
        </form>
      </div>

      {q && (
        <p className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-signal-dim">
          「{q}」· 共 {results.length} 条结果
        </p>
      )}

      {!q ? (
        <div className="mt-10 rounded-2xl border border-dashed border-signal-border bg-signal-panel-soft p-10 text-center">
          <p className="text-sm text-signal-muted">输入关键词开始检索个人影音档案。</p>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-signal-border bg-signal-panel-soft p-10 text-center">
          <p className="text-sm font-medium text-signal-ink">没有找到匹配的内容。</p>
          <p className="mt-2 text-xs text-signal-muted">试试更短的关键词，或切换分类筛选。</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {results.map((result) => {
            const meta = TYPE_META[result.type] ?? TYPE_META.music
            return (
              <li key={`${result.type}-${result.id}`}>
                <Link
                  href={result.path}
                  className="group flex gap-5 rounded-2xl border border-signal-border bg-signal-panel-soft p-4 transition-all hover:-translate-y-0.5 hover:border-signal-ink/35 hover:shadow-md"
                >
                  <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg border border-signal-border bg-signal-panel">
                    <Image
                      src={resolveImageUrl(result.imageUrl)}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 text-[0.64rem] font-medium uppercase tracking-[0.18em] text-signal-dim">
                      <span className={`size-1.5 rounded-full ${meta.dot}`} />
                      <span>{meta.label}</span>
                      <span className="text-signal-border">·</span>
                      <span className="font-display text-xs tabular-nums text-signal-ink">
                        {result.score.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 font-display text-lg font-medium text-signal-ink transition-colors group-hover:text-accent-terracotta">
                      {result.title}
                    </p>
                    <p className="text-xs text-signal-muted">{result.meta}</p>
                    {result.excerpt && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-signal-dim">
                        {result.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
