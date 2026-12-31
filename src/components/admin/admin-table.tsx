'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { formatDateTime } from '@/lib/format'
import { resolveImageUrl } from '@/lib/images'

export interface AdminRow {
  id: number
  slug: string
  title: string
  subtitle: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  score: number | string
  coverImage: string | null
  updatedAt: Date | string | null | undefined
  views?: number
}

const STATUS_LABEL: Record<AdminRow['status'], string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  ARCHIVED: '已归档',
}

const STATUS_STYLE: Record<AdminRow['status'], string> = {
  DRAFT: 'bg-signal-panel text-signal-muted',
  PUBLISHED: 'bg-accent-pine/12 text-accent-pine',
  ARCHIVED: 'bg-signal-panel text-signal-dim',
}

const DELETE_ENDPOINT: Record<'review' | 'anime' | 'movie', string> = {
  review: '/api/admin/reviews',
  anime: '/api/admin/anime',
  movie: '/api/admin/movies',
}

function toDate(value: AdminRow['updatedAt']): Date {
  const date = value instanceof Date ? value : new Date(value ?? 0)
  return Number.isNaN(date.getTime()) ? new Date(0) : date
}

export function AdminTable({
  rows,
  type,
  basePath,
  publicBase,
}: {
  rows: AdminRow[]
  type: 'review' | 'anime' | 'movie'
  basePath: string
  publicBase: string
}) {
  const [deletingId, setDeletingId] = useState<number | null>(null)

  async function handleDelete(row: AdminRow) {
    if (deletingId !== null) return
    if (!window.confirm(`确定删除「${row.title}」吗？此操作不可撤销。`)) return

    setDeletingId(row.id)
    try {
      const response = await fetch(`${DELETE_ENDPOINT[type]}/${row.id}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null
        throw new Error(data?.error?.message ?? '删除失败')
      }
      toast.success('已删除')
      window.location.reload()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '删除失败')
    } finally {
      setDeletingId(null)
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-signal-border bg-signal-panel-soft px-6 py-16 text-center">
        <p className="text-sm text-signal-muted">暂无内容。</p>
        <a
          href={`${basePath}/new`}
          className="mt-4 inline-block rounded-full bg-signal-ink px-5 py-2 text-xs font-medium text-[#fbf9f5]"
        >
          + 新建第一条
        </a>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-signal-border overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft">
      {rows.map((row) => (
        <li
          key={row.id}
          className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-signal-bg/50"
        >
          <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-signal-border bg-signal-panel">
            <img
              src={resolveImageUrl(row.coverImage)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <a
              href={`${basePath}/${row.id}`}
              className="line-clamp-1 text-sm font-medium text-signal-ink hover:text-accent-terracotta"
            >
              {row.title}
            </a>
            <p className="line-clamp-1 text-xs text-signal-muted">{row.subtitle}</p>
          </div>

          <div className="hidden items-center gap-5 text-xs text-signal-muted sm:flex">
            <span className="font-display text-sm tabular-nums text-signal-ink">
              {Number(row.score).toFixed(1)}
            </span>
            {row.views !== undefined && <span className="tabular-nums">{row.views} 浏览</span>}
            <span
              className={`rounded-full px-2.5 py-0.5 text-[0.64rem] font-medium ${STATUS_STYLE[row.status]}`}
            >
              {STATUS_LABEL[row.status]}
            </span>
            <time className="tabular-nums text-signal-dim">{formatDateTime(toDate(row.updatedAt))}</time>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs font-medium">
            <a
              href={`${publicBase}/${row.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-signal-muted hover:text-signal-ink"
            >
              查看
            </a>
            <a href={`${basePath}/${row.id}`} className="text-signal-ink hover:text-accent-terracotta">
              编辑
            </a>
            <button
              type="button"
              onClick={() => void handleDelete(row)}
              disabled={deletingId === row.id}
              className="cursor-pointer text-signal-dim transition-colors hover:text-red-700 disabled:opacity-50"
            >
              {deletingId === row.id ? '删除中…' : '删除'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
