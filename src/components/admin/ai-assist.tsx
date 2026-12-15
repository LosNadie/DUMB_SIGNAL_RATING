'use client'

import { Database, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'

export type AiDraft = {
  artist?: string
  albumTitle?: string
  title?: string
  content?: string
  description?: string
  score?: number
  coverImage?: string
  backgroundImage?: string
  studio?: string
  director?: string
  actors?: string
  genres?: string[]
  releaseDate?: string
  tracks?: string
  year?: string
  region?: string
}

interface AiAssistProps {
  kind: 'review' | 'anime' | 'movie'
  onDraft: (draft: AiDraft) => void
}

const SOURCE_META = {
  review: {
    badge: 'Last.fm + DeepSeek',
    desc: '秒级拉取 Last.fm 官方封面与曲目表，也可结合 DeepSeek 起草乐评正文。',
  },
  anime: {
    badge: 'AniList + DeepSeek',
    desc: '从 AniList 拉取封面、制作公司、年份与评分；中文名未直命中时可用 AI 自动翻译检索。',
  },
  movie: {
    badge: 'TMDB + DeepSeek',
    desc: '从 TMDB 拉取官方海报、背景图、导演、主演与地区；配合 DeepSeek 可多候选消歧并写评。',
  },
} as const

export function AiAssist({ kind, onDraft }: AiAssistProps) {
  const [artist, setArtist] = useState('')
  const [albumTitle, setAlbumTitle] = useState('')
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [title, setTitle] = useState('')
  const [loadingMode, setLoadingMode] = useState<'metadata' | 'ai' | null>(null)

  const info = SOURCE_META[kind]
  const canFetchMeta = kind === 'review' ? Boolean(artist.trim() && albumTitle.trim()) : Boolean(title.trim())
  const canRunAi = kind === 'review' ? Boolean(artist.trim() && albumTitle.trim() && year.trim()) : Boolean(title.trim())

  async function run(mode: 'metadata' | 'ai') {
    setLoadingMode(mode)
    try {
      const endpoint = mode === 'metadata' ? `/api/admin/metadata/${kind}` : `/api/admin/ai/${kind}`
      const body = kind === 'review' ? { artist, albumTitle, year } : { title }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await response.json()) as {
        source?: string
        draft?: AiDraft
        error?: { message?: string }
      }
      if (!response.ok || !data.draft) {
        throw new Error(data.error?.message ?? (mode === 'metadata' ? '资料拉取失败' : 'AI 生成失败'))
      }

      // Merge user-entered anchors so artist/albumTitle/title always fill the main form cleanly
      onDraft({
        ...(kind === 'review' ? { artist: artist.trim(), albumTitle: albumTitle.trim(), year: year.trim() } : { title: title.trim() }),
        ...data.draft,
      })

      toast.success(
        mode === 'metadata'
          ? `已从 ${data.source ?? info.badge} 拉取官方资料并回填表单`
          : '资料与 AI 初稿已自动回填，请检查后保存',
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '操作失败')
    } finally {
      setLoadingMode(null)
    }
  }

  return (
    <section className="rounded-2xl border border-signal-border bg-signal-panel p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="signal-label">快速收藏 · 资料拉取</p>
        <span className="rounded-full border border-signal-border bg-signal-panel-soft px-2.5 py-0.5 text-[0.62rem] font-medium text-signal-ink">
          {info.badge}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-signal-muted">{info.desc}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {kind === 'review' ? (
          <>
            <div>
              <Label htmlFor="ai-artist">艺人</Label>
              <Input
                id="ai-artist"
                value={artist}
                placeholder="如 Radiohead"
                onChange={(event) => setArtist(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ai-album">专辑</Label>
              <Input
                id="ai-album"
                value={albumTitle}
                placeholder="如 In Rainbows"
                onChange={(event) => setAlbumTitle(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ai-year">年份</Label>
              <Input
                id="ai-year"
                value={year}
                inputMode="numeric"
                onChange={(event) => setYear(event.target.value)}
              />
            </div>
          </>
        ) : (
          <div className="sm:col-span-2">
            <Label htmlFor="ai-title">作品名</Label>
            <Input
              id="ai-title"
              value={title}
              placeholder={kind === 'anime' ? '如 葬送的芙莉莲 或 Frieren' : '如 奥本海默 或 Poor Things'}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={loadingMode !== null || !canFetchMeta}
          onClick={() => void run('metadata')}
        >
          <Database className="size-3.5" />
          {loadingMode === 'metadata' ? '拉取资料中…' : '一键拉取资料'}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loadingMode !== null || !canRunAi}
          onClick={() => void run('ai')}
        >
          <Sparkles className="size-3.5" />
          {loadingMode === 'ai' ? '生成中，约需 20–60 秒…' : '拉取 + AI 写初稿'}
        </Button>
      </div>
    </section>
  )
}
