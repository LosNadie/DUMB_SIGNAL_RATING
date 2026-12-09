import Link from 'next/link'

import { AdminTable, type AdminRow } from '@/components/admin/admin-table'
import { listAdminReviews } from '@/server/content-service'

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const rows = await listAdminReviews(q)

  const mapped: AdminRow[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.album.title,
    subtitle: row.album.artist,
    status: row.status,
    score: Number(row.score),
    coverImage: row.coverImage || row.album.coverImage,
    updatedAt: row.updatedAt,
  }))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-signal-ink">音乐管理</h1>
        <Link
          href="/admin/reviews/new"
          className="rounded-full bg-signal-ink px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-accent-terracotta"
        >
          + 新建乐评
        </Link>
      </div>

      <form method="get" className="mt-6 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索专辑或艺人…"
          className="h-10 w-full max-w-xs rounded-xl border border-signal-border bg-signal-panel-soft px-3.5 text-sm text-signal-ink placeholder:text-signal-dim focus:border-signal-ink focus:outline-none"
        />
        <button
          type="submit"
          className="h-10 cursor-pointer rounded-xl bg-signal-ink px-4 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] hover:bg-[#2b2926]"
        >
          搜索
        </button>
        {q && (
          <Link href="/admin/reviews" className="flex items-center px-2 text-xs font-medium text-signal-muted hover:text-signal-ink">
            重置
          </Link>
        )}
      </form>

      <div className="mt-6">
        <AdminTable rows={mapped} type="review" basePath="/admin/reviews" publicBase="/music" />
      </div>
    </div>
  )
}
