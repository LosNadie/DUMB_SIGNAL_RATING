'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/music', label: 'MUSIC' },
  { href: '/anime', label: 'ANIME' },
  { href: '/movie', label: 'MOVIE' },
] as const

export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="主导航" className="flex items-center gap-2 sm:gap-3">
      {NAV.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`group relative inline-flex rounded-full p-[1px] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              isActive
                ? 'bg-gradient-to-b from-white via-[#cfd6e2] to-white/80 shadow-[0_8px_26px_-8px_rgba(220,228,244,0.45)]'
                : 'bg-gradient-to-b from-white/35 via-white/12 to-white/22 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_rgba(218,226,240,0.35)]'
            }`}
          >
            <span
              className={`relative inline-flex h-8 items-center justify-center rounded-full px-4 text-[0.8125rem] font-medium tracking-[0.22em] transition-[background,color,box-shadow] duration-200 sm:h-9 sm:px-5 ${
                isActive
                  ? 'bg-gradient-to-b from-[#ffffff] via-[#d7dce5] to-[#eef1f7] text-[#0d0e11] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                  : 'bg-gradient-to-b from-[#24262c]/90 via-[#121316]/95 to-[#1b1d23]/92 text-[#cfd4de] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] group-hover:from-[#ffffff] group-hover:via-[#d7dce5] group-hover:to-[#eef1f7] group-hover:text-[#0d0e11]'
              }`}
            >
              <span className="translate-x-[0.11em]">{item.label}</span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
