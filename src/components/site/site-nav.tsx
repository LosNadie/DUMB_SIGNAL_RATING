'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/music', label: '音乐', en: 'MUSIC', dot: 'bg-accent-terracotta' },
  { href: '/anime', label: '动漫', en: 'ANIME', dot: 'bg-accent-slate' },
  { href: '/movie', label: '电影', en: 'MOVIE', dot: 'bg-accent-pine' },
]

export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="主导航" className="flex items-center gap-1 sm:gap-2">
      {NAV.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs transition-all duration-200 ${
              isActive
                ? 'bg-signal-ink text-[#f5f3ee]'
                : 'text-signal-muted hover:bg-signal-panel hover:text-signal-ink'
            }`}
          >
            <span
              aria-hidden
              className={`size-1.5 rounded-full transition-opacity ${item.dot} ${
                isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
              }`}
            />
            <span className="font-medium tracking-[0.04em]">{item.label}</span>
            <span
              className={`hidden text-[0.6rem] uppercase tracking-[0.18em] md:inline ${
                isActive ? 'text-white/55' : 'text-signal-dim'
              }`}
            >
              {item.en}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
