import Image from 'next/image'
import Link from 'next/link'

import { deleteContentAction } from '@/actions/admin/content'
import { formatDateTime } from '@/lib/format'
import { isExternalImageUrl, resolveImageUrl } from '@/lib/images'

export interface AdminRow {
  id: number
  slug: string
  title: string
  subtitle: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  score: number | string
  coverImage: string | null
  updatedAt: Date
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
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-signal-border bg-signal-panel-soft px-6 py-16 text-center">
        <p className="text-sm text-signal-muted">暂无内容。</p>
        <Link
          href={`${basePath}/new`}
          className="mt-4 inline-block rounded-full bg-signal-ink px-5 py-2 text-xs font-medium text-[#fbf9f5]"
        >
          + 新建第一条
        </Link>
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
            <Image
              src={resolveImageUrl(row.coverImage)}
              alt=""
              fill
              unoptimized={isExternalImageUrl(resolveImageUrl(row.coverImage))}
              sizes="48px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Link
              href={`${basePath}/${row.id}`}
              className="line-clamp-1 text-sm font-medium text-signal-ink hover:text-accent-terracotta"
            >
              {row.title}
            </Link>
            <p className="line-clamp-1 text-xs text-signal-muted">{row.subtitle}</p>
          </div>

          <div className="hidden items-center gap-5 text-xs text-signal-muted sm:flex">
            <span className="font-display text-sm tabular-nums text-signal-ink">
              {Number(row.score).toFixed(1)}
            </span>
            {row.views !== undefined && <span className="tabular-nums">{row.views} 浏览</span>}
            <span className={`rounded-full px-2.5 py-0.5 text-[0.64rem] font-medium ${STATUS_STYLE[row.status]}`}>
              {STATUS_LABEL[row.status]}
            </span>
            <time className="tabular-nums text-signal-dim">{formatDateTime(row.updatedAt)}</time>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs font-medium">
            <Link
              href={`${publicBase}/${row.slug}`}
              target="_blank"
              className="text-signal-muted hover:text-signal-ink"
            >
              查看
            </Link>
            <Link href={`${basePath}/${row.id}`} className="text-signal-ink hover:text-accent-terracotta">
              编辑
            </Link>
            <form action={deleteContentAction}>
              <input type="hidden" name="type" value={type} />
              <input type="hidden" name="id" value={row.id} />
              <button
                type="submit"
                className="cursor-pointer text-signal-dim transition-colors hover:text-red-700"
              >
                删除
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  )
}
