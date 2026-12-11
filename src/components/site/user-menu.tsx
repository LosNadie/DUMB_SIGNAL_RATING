'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { logoutAction } from '@/actions/auth'
import type { CurrentUser } from '@/types/auth'

export function UserMenu({
  user,
  dark = false,
}: {
  user: CurrentUser | null
  dark?: boolean
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!user) {
    return (
      <Link
        href="/login"
        className={`inline-flex h-9 items-center rounded-full px-4 text-[0.875rem] font-medium transition-[background,color,border-color,box-shadow] duration-200 ${
          dark
            ? 'chrome-control text-[#dde1e8] hover:border-white/45 hover:text-white'
            : 'bg-signal-ink text-[#f5f3ee] hover:bg-[#2b2926]'
        }`}
      >
        登录
      </Link>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[0.875rem] font-medium transition-[background-color,border-color,color] duration-200 ${
          dark
            ? 'chrome-control text-[#eef1f6] hover:border-white/45'
            : 'border border-signal-border bg-signal-panel-soft text-signal-ink hover:border-signal-ink/40'
        }`}
      >
        <span className="max-w-[7rem] truncate">{user.username}</span>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 top-[calc(100%+8px)] z-50 w-48 overflow-hidden rounded-xl py-1.5 shadow-2xl ${
            dark
              ? 'chrome-panel backdrop-blur-xl'
              : 'border border-signal-border bg-signal-panel-soft'
          }`}
        >
          <Link
            href="/profile"
            role="menuitem"
            className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
              dark
                ? 'text-[#eef1f6] hover:bg-white/[0.08]'
                : 'text-signal-ink hover:bg-signal-panel'
            }`}
          >
            个人主页
          </Link>
          {(user.role === 'ADMIN' || user.role === 'EDITOR') && (
            <>
              <Link
                href="/admin"
                role="menuitem"
                className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
                  dark
                    ? 'text-[#eef1f6] hover:bg-white/[0.08]'
                    : 'text-signal-ink hover:bg-signal-panel'
                }`}
              >
                收藏后台
              </Link>
              <Link
                href="/admin/reviews/new"
                role="menuitem"
                className={`block px-4 py-2 text-sm transition-colors ${
                  dark
                    ? 'text-[#a5abb6] hover:bg-white/[0.08] hover:text-white'
                    : 'text-signal-muted hover:bg-signal-panel hover:text-signal-ink'
                }`}
              >
                收藏专辑
              </Link>
              <Link
                href="/admin/anime/new"
                role="menuitem"
                className={`block px-4 py-2 text-sm transition-colors ${
                  dark
                    ? 'text-[#a5abb6] hover:bg-white/[0.08] hover:text-white'
                    : 'text-signal-muted hover:bg-signal-panel hover:text-signal-ink'
                }`}
              >
                收藏动漫
              </Link>
              <Link
                href="/admin/movies/new"
                role="menuitem"
                className={`block px-4 py-2 text-sm transition-colors ${
                  dark
                    ? 'text-[#a5abb6] hover:bg-white/[0.08] hover:text-white'
                    : 'text-signal-muted hover:bg-signal-panel hover:text-signal-ink'
                }`}
              >
                收藏电影
              </Link>
            </>
          )}
          <div className={`my-1 border-t ${dark ? 'border-white/10' : 'border-signal-border'}`} />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void logoutAction().then(() => {
                setOpen(false)
                router.refresh()
              })
            }}
            className={`block w-full cursor-pointer px-4 py-2.5 text-left text-sm transition-colors ${
              dark
                ? 'text-[#9aa0ac] hover:bg-white/[0.08] hover:text-white'
                : 'text-signal-muted hover:bg-signal-ink hover:text-[#f5f3ee]'
            }`}
          >
            退出登录
          </button>
        </div>
      )}
    </div>
  )
}
