import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { SearchBar } from '@/components/search/search-bar'
import { JsonLd } from '@/components/seo/json-ld'
import { parseSearchQuery, searchContent } from '@/lib/data/search'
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

const TYPE_LABEL: Record<string, string> = {
  music: 'MUSIC',
  anime: 'ANIME',
  movie: 'MOVIE',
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
    <div className="mx-auto max-w-[980px] px-5 pb-20 pt-10 md:px-8 md:pt-14">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '搜索', path: '/search' },
        ])}
      />

      <header>
        <h1 className="chrome-text text-3xl font-semibold tracking-[-0.03em] sm:text-4xl md:text-[2.75rem]">
          跨分类检索
        </h1>
        <p className="mt-3 text-[0.9375rem] text-[#9299a6]">
          在专辑、动漫与电影档案中按标题、创作者或演员查找。
        </p>

        <SearchBar initialQuery={q} initialType={type} />
      </header>

      {q && (
        <p className="mt-8 text-[0.875rem] text-[#848b98]">
          「{q}」共 {results.length} 条结果
        </p>
      )}

      {!q ? (
        <div className="liquid-glass mt-8 rounded-[24px] p-12 text-center">
          <p className="text-[0.9375rem] text-[#969dab]">输入关键词并回车，开始检索个人影音档案。</p>
        </div>
      ) : results.length === 0 ? (
        <div className="liquid-glass mt-6 rounded-[24px] p-12 text-center">
          <p className="text-base font-medium text-[#eef1f6]">没有找到匹配的内容。</p>
          <p className="mt-2 text-[0.875rem] text-[#848b98]">试试更短的关键词，或切换分类范围。</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3.5">
          {results.map((result) => (
            <li key={`${result.type}-${result.id}`}>
              <Link
                href={result.path}
                className="liquid-glass-card group relative flex items-center gap-5 overflow-hidden rounded-[20px] p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-white/28"
              >
                <div
                  className={`relative shrink-0 overflow-hidden rounded-[12px] border border-white/15 bg-[#0c0d11] ${
                    result.type === 'music' ? 'size-20' : 'h-24 w-18'
                  }`}
                >
                  <Image
                    src={resolveImageUrl(result.imageUrl)}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="line-clamp-1 text-base font-medium text-[#f2f4f8] transition-colors duration-200 group-hover:text-white">
                      {result.title}
                    </p>
                    <span className="chrome-text shrink-0 text-base font-semibold tabular-nums">
                      {result.score.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.875rem] text-[#969dab]">
                    {result.meta}
                    <span className="text-[#69707d]"> · {TYPE_LABEL[result.type] ?? 'ARCHIVE'}</span>
                  </p>
                  {result.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-[0.875rem] leading-relaxed text-[#767d8b]">
                      {result.excerpt}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
