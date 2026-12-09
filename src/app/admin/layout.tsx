import type { Metadata } from 'next'
import Link from 'next/link'

import { requireEditor } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: '收藏后台',
  robots: { index: false, follow: false },
}

const NAV = [
  { href: '/admin', label: '概览', dot: 'bg-white/60' },
  { href: '/admin/reviews', label: '音乐', dot: 'bg-accent-terracotta' },
  { href: '/admin/anime', label: '动漫', dot: 'bg-accent-slate' },
  { href: '/admin/movies', label: '电影', dot: 'bg-accent-pine' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireEditor()

  return (
    <div className="min-h-svh bg-signal-bg text-signal-ink">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-signal-ink text-[#fbf9f5]">
        <div className="mx-auto flex h-15 max-w-[1360px] items-center gap-5 px-5 md:px-8">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center rounded-full border border-white/30">
              <span className="size-1.5 rounded-full bg-accent-terracotta" />
            </span>
            <span className="signal-logo text-sm font-medium text-[#fbf9f5]">DUMB</span>
            <span className="hidden text-[0.62rem] uppercase tracking-[0.22em] text-white/40 sm:inline">
              Studio
            </span>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-[#fbf9f5]"
              >
                <span className={`size-1.5 rounded-full ${item.dot}`} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-4 text-xs text-white/55">
            <span className="hidden sm:inline">{user.username}</span>
            <Link
              href="/"
              className="rounded-full border border-white/20 px-3.5 py-1 text-xs font-medium text-[#fbf9f5] transition-colors hover:border-white/50 hover:bg-white/10"
            >
              返回站点
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1360px] px-5 py-9 md:px-8">{children}</div>
    </div>
  )
}
