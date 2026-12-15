'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { CurrentUser } from '@/types/auth'

const CHROME_NAV = [{ href: '/myside', label: 'MYSIDE' }] as const

/** The three collection paths feed the one archive page, so they light it up too. */
const ARCHIVE_PREFIXES = ['/myside', '/music', '/anime', '/movie'] as const

export function SiteHeader({ user: _user }: { user: CurrentUser | null }) {
  void _user
  const pathname = usePathname()

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-7 sm:pt-9">
      <nav aria-label="主导航" className="pointer-events-auto flex items-center gap-3 sm:gap-5">
        {CHROME_NAV.map((item) => {
          const isActive = ARCHIVE_PREFIXES.some(
            (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
          )
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative inline-flex rounded-full p-[1px] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                isActive
                  ? 'bg-gradient-to-b from-white via-[#d4dbe6] to-white/85 shadow-[0_12px_34px_-8px_rgba(218,226,240,0.48)]'
                  : 'bg-gradient-to-b from-white/45 via-white/14 to-white/28 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.95)] hover:-translate-y-0.5 hover:shadow-[0_12px_34px_-8px_rgba(218,226,240,0.42)]'
              }`}
            >
              <span
                className={`relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full px-5 text-[0.8125rem] font-medium tracking-[0.26em] backdrop-blur-xl transition-[background,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11 sm:px-8 ${
                  isActive
                    ? 'bg-gradient-to-b from-[#ffffff] via-[#d7dce5] to-[#eff2f7] text-[#0d0e11] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                    : 'bg-gradient-to-b from-[#26282e]/90 via-[#121316]/95 to-[#1c1e24]/92 text-[#dde1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(0,0,0,0.65)] group-hover:from-[#ffffff] group-hover:via-[#d7dce5] group-hover:to-[#eff2f7] group-hover:text-[#0d0e11] group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                }`}
              >
                <span className="relative z-10 translate-x-[0.13em]">{item.label}</span>
              </span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
