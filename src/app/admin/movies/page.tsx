import Link from 'next/link'

import { AdminTable, type AdminRow } from '@/components/admin/admin-table'
import { listAdminMovies } from '@/server/content-service'

export default async function AdminMoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const rows = await listAdminMovies(q)

  const mapped: AdminRow[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.director,
    status: row.status,
    score: Number(row.score),
    coverImage: row.coverImage,
    updatedAt: row.updatedAt,
  }))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-signal-ink">电影管理</h1>
        <Link
          href="/admin/movies/new"
          className="rounded-full bg-signal-ink px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-accent-pine"
        >
          + 新建电影
        </Link>
      </div>

      <form method="get" className="mt-6 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索片名或导演…"
          className="h-10 w-full max-w-xs rounded-xl border border-signal-border bg-signal-panel-soft px-3.5 text-sm text-signal-ink placeholder:text-signal-dim focus:border-signal-ink focus:outline-none"
        />
        <button
          type="submit"
          className="h-10 cursor-pointer rounded-xl bg-signal-ink px-4 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] hover:bg-[#2b2926]"
        >
          搜索
        </button>
        {q && (
          <Link href="/admin/movies" className="flex items-center px-2 text-xs font-medium text-signal-muted hover:text-signal-ink">
            重置
          </Link>
        )}
      </form>

      <div className="mt-6">
        <AdminTable rows={mapped} type="movie" basePath="/admin/movies" publicBase="/movie" />
      </div>
    </div>
  )
}
