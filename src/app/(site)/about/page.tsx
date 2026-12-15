import { ArrowUpRight } from 'lucide-react'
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

const PILLARS = [
  {
    href: '/myside#music',
    title: '音乐与专辑',
    description: '以专辑为单位记录编曲层次、声音质地与曲目表，支持 Last.fm 资料拉取。',
  },
  {
    href: '/myside#anime',
    title: '动漫与番剧',
    description: '聚焦作画、分镜演出与配乐余温，支持 AniList 元数据一键导入。',
  },
  {
    href: '/myside#movie',
    title: '电影与银幕',
    description: '从作者电影到类型片，结合 TMDB 资料留存银幕上的个人观影坐标。',
  },
] as const

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[960px] px-5 pb-20 pt-10 md:px-8 md:pt-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '关于', path: '/about' },
        ])}
      />

      <header className="border-b border-white/10 pb-10">
        <h1 className="chrome-text font-display text-4xl font-medium leading-[1.16] tracking-[-0.03em] sm:text-5xl">
          记录值得再次播放与观看的作品。
        </h1>
        <p className="mt-5 max-w-[60ch] text-base leading-[1.9] text-[#9ca2ae]">
          DUMB 是一座私人影音档案馆，用来收藏反复回听的专辑、难以忘怀的动漫与电影，以克制而诚实的个人注记留存时间里的共振。
        </p>
      </header>

      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {PILLARS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="chrome-panel group flex flex-col justify-between rounded-2xl p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/35"
          >
            <div>
              <h2 className="font-display text-xl font-medium text-[#eef1f6] transition-colors duration-200 group-hover:text-white">
                {item.title}
              </h2>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-[#9ca2ae]">
                {item.description}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-[0.875rem] text-[#cfd4de] transition-colors duration-200 group-hover:text-white">
              浏览档案
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="chrome-panel mt-10 rounded-2xl p-7 md:p-10">
        <h2 className="chrome-text font-display text-2xl font-medium">架构与扩展</h2>
        <p className="mt-4 max-w-[64ch] text-[0.9375rem] leading-[1.9] text-[#9ca2ae]">
          本站基于 Next.js 15（App Router）、PostgreSQL 与 Prisma 全栈构建，兼具服务端直出速度与画册般的沉浸阅读体验。未来可按同一模块结构继续扩展书单、游戏或年度精选栏目。
        </p>
        <div className="mt-7">
          <Link
            href="/"
            className="chrome-button-solid inline-flex h-10 items-center rounded-full px-6 text-[0.875rem] font-medium transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105"
          >
            返回首屏
          </Link>
        </div>
      </section>
    </div>
  )
}
