'use client'

import dynamic from 'next/dynamic'
import { useActionState, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import {
  saveAnimeAction,
  saveMovieAction,
  saveReviewAction,
  type ContentActionState,
} from '@/actions/admin/content'
import { AiAssist, type AiDraft } from '@/components/admin/ai-assist'
import { ImageUploader } from '@/components/admin/image-uploader'
import { Button } from '@/components/ui/button'
import { FieldError, Input, Label, Textarea } from '@/components/ui/input'
import { GENRE_GROUP_LABELS, GENRES, type GenreGroup } from '@/lib/genres'

const RichEditor = dynamic(
  () => import('@/components/admin/rich-editor').then((mod) => mod.RichEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[300px] rounded-xl border border-signal-border bg-signal-panel-soft p-4 text-xs text-signal-dim">
        编辑器加载中…
      </div>
    ),
  },
)

export type ContentKind = 'review' | 'anime' | 'movie'

export interface ContentFormValues {
  id?: number
  slug?: string
  title?: string
  excerpt?: string
  contentHtml?: string
  coverImage?: string
  backgroundImage?: string
  score?: number
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  genres?: string[]
  artist?: string
  albumTitle?: string
  label?: string
  tracks?: string[]
  mvUrl?: string
  studio?: string
  director?: string
  actors?: string[]
  region?: string
  releaseDate?: string | null
}

const initialState: ContentActionState = {}

const ACTIONS = {
  review: saveReviewAction,
  anime: saveAnimeAction,
  movie: saveMovieAction,
} as const

function normalizeTracksText(raw: string): string {
  if (raw.includes('\n')) return raw
  return raw
    .split(/\s*\/\s*/)
    .map((item) => item.trim())
    .filter(Boolean)
    .join('\n')
}

export function ContentForm({ kind, values }: { kind: ContentKind; values?: ContentFormValues }) {
  const [state, action, pending] = useActionState(ACTIONS[kind], initialState)
  const [status, setStatus] = useState(values?.status ?? 'DRAFT')

  // Fully controlled state so Last.fm / AniList / TMDB / AI autofills update every input immediately
  const [artist, setArtist] = useState(values?.artist ?? '')
  const [albumTitle, setAlbumTitle] = useState(values?.albumTitle ?? '')
  const [label, setLabel] = useState(values?.label ?? '')
  const [title, setTitle] = useState(values?.title ?? '')
  const [studio, setStudio] = useState(values?.studio ?? '')
  const [director, setDirector] = useState(values?.director ?? '')
  const [region, setRegion] = useState(values?.region ?? '')
  const [actorsText, setActorsText] = useState(values?.actors?.join('，') ?? '')
  const [releaseDate, setReleaseDate] = useState(values?.releaseDate?.slice(0, 10) ?? '')
  const [score, setScore] = useState(String(values?.score ?? 8.5))
  const [slug, setSlug] = useState(values?.slug ?? '')
  const [coverImage, setCoverImage] = useState(values?.coverImage ?? '')
  const [backgroundImage, setBackgroundImage] = useState(values?.backgroundImage ?? '')
  const [tracksText, setTracksText] = useState(values?.tracks?.join('\n') ?? '')
  const [mvUrl, setMvUrl] = useState(values?.mvUrl ?? '')
  const [excerpt, setExcerpt] = useState(values?.excerpt ?? '')
  const [genres, setGenres] = useState<string[]>(values?.genres ?? [])
  const [contentHtml, setContentHtml] = useState(values?.contentHtml ?? '')

  useEffect(() => {
    if (state.error) toast.error(state.error)
  }, [state.error])

  function applyDraft(next: AiDraft) {
    if (next.artist) setArtist(next.artist)
    if (next.albumTitle) setAlbumTitle(next.albumTitle)
    if (next.title) setTitle(next.title)
    if (next.studio) setStudio(next.studio)
    if (next.director) setDirector(next.director)
    if (next.region) setRegion(next.region)
    if (next.actors) setActorsText(next.actors)
    if (next.releaseDate) {
      setReleaseDate(next.releaseDate.slice(0, 10))
    } else if (next.year && /^\d{4}$/.test(next.year)) {
      setReleaseDate(`${next.year}-01-01`)
    }
    if (next.score !== undefined && Number.isFinite(Number(next.score))) {
      setScore(String(next.score))
    }
    if (next.coverImage) setCoverImage(next.coverImage)
    if (next.backgroundImage) setBackgroundImage(next.backgroundImage)
    if (next.tracks) setTracksText(normalizeTracksText(next.tracks))
    if (next.genres?.length) setGenres(next.genres)
    const body = next.content || next.description
    if (body) setContentHtml(body)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form action={action} className="space-y-8">
        {values?.id && <input type="hidden" name="id" value={values.id} />}
        <input type="hidden" name="status" value={status} />

        <section className="grid gap-5 md:grid-cols-2">
          {kind === 'review' ? (
            <>
              <div>
                <Label htmlFor="artist">艺人</Label>
                <Input
                  id="artist"
                  name="artist"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.artist}</FieldError>
              </div>
              <div>
                <Label htmlFor="albumTitle">专辑名</Label>
                <Input
                  id="albumTitle"
                  name="albumTitle"
                  value={albumTitle}
                  onChange={(e) => setAlbumTitle(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.albumTitle}</FieldError>
              </div>
              <div>
                <Label htmlFor="label">厂牌</Label>
                <Input
                  id="label"
                  name="label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </div>
            </>
          ) : kind === 'anime' ? (
            <>
              <div>
                <Label htmlFor="title">标题</Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.title}</FieldError>
              </div>
              <div>
                <Label htmlFor="studio">制作公司</Label>
                <Input
                  id="studio"
                  name="studio"
                  value={studio}
                  onChange={(e) => setStudio(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.studio}</FieldError>
              </div>
            </>
          ) : (
            <>
              <div>
                <Label htmlFor="title">片名</Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.title}</FieldError>
              </div>
              <div>
                <Label htmlFor="director">导演</Label>
                <Input
                  id="director"
                  name="director"
                  value={director}
                  onChange={(e) => setDirector(e.target.value)}
                  required
                />
                <FieldError>{state.fieldErrors?.director}</FieldError>
              </div>
              <div>
                <Label htmlFor="region">地区</Label>
                <Input
                  id="region"
                  name="region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="actorsText">演员（逗号分隔）</Label>
                <Input
                  id="actorsText"
                  name="actorsText"
                  value={actorsText}
                  onChange={(e) => setActorsText(e.target.value)}
                />
              </div>
            </>
          )}

          <div>
            <Label htmlFor="releaseDate">发行日期</Label>
            <Input
              id="releaseDate"
              name="releaseDate"
              type="date"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
            />
            <FieldError>{state.fieldErrors?.releaseDate}</FieldError>
          </div>

          <div>
            <Label htmlFor="score">评分（0–10）</Label>
            <Input
              id="score"
              name="score"
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              required
            />
            <FieldError>{state.fieldErrors?.score}</FieldError>
          </div>

          <div>
            <Label htmlFor="slug">Slug（留空自动生成）</Label>
            <Input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="自动生成"
            />
            <FieldError>{state.fieldErrors?.slug}</FieldError>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <ImageUploader name="coverImage" label="封面图" defaultValue={coverImage} />
          <ImageUploader name="backgroundImage" label="背景图（可选）" defaultValue={backgroundImage} />
        </section>

        {kind === 'review' && (
          <section className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="tracksText">曲目（每行一首）</Label>
              <Textarea
                id="tracksText"
                name="tracksText"
                rows={6}
                value={tracksText}
                onChange={(e) => setTracksText(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="mvUrl">MV 链接（可选）</Label>
              <Input
                id="mvUrl"
                name="mvUrl"
                value={mvUrl}
                onChange={(e) => setMvUrl(e.target.value)}
              />
            </div>
          </section>
        )}

        <section>
          <Label>风格（可多选）</Label>
          <GenrePicker selected={genres} onChange={setGenres} />
        </section>

        <section>
          <Label htmlFor="excerpt">摘要（留空自动从正文提取）</Label>
          <Textarea
            id="excerpt"
            name="excerpt"
            rows={2}
            maxLength={300}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </section>

        <section>
          <Label>正文</Label>
          <RichEditor
            name="contentHtml"
            value={contentHtml}
            onChangeValue={setContentHtml}
            placeholder="开始写作…"
          />
          <FieldError>{state.fieldErrors?.contentHtml}</FieldError>
        </section>

        <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-signal-border bg-signal-bg/95 py-4 backdrop-blur">
          <Button type="submit" disabled={pending} onClick={() => setStatus('PUBLISHED')}>
            {pending ? '保存中…' : '发布收藏'}
          </Button>
          <Button
            type="submit"
            variant="outline"
            disabled={pending}
            onClick={() => setStatus('DRAFT')}
          >
            保存草稿
          </Button>
          {values?.id && (
            <span className="text-xs text-signal-dim">正在编辑 #{values.id}</span>
          )}
          {state.error && <span className="text-xs font-medium text-accent-terracotta">{state.error}</span>}
        </div>
      </form>

      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <AiAssist kind={kind} onDraft={applyDraft} />
        <div className="rounded-2xl border border-signal-border bg-signal-panel-soft p-5 text-xs leading-relaxed text-signal-muted">
          <p className="signal-label">使用提示</p>
          <ul className="mt-2.5 space-y-1.5">
            <li>· 「一键拉取资料」直接抓取官方封面、曲目与元数据并自动压缩为本地 WebP。</li>
            <li>· 拉取结果仅回填表单，检查或微调后再点击「发布收藏」入库。</li>
            <li>· 正文会在服务端清洗，iframe 仅允许 YouTube / B 站。</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}

function GenrePicker({
  selected,
  onChange,
}: {
  selected: string[]
  onChange: (next: string[]) => void
}) {
  const groups = useMemo(() => {
    const map = new Map<GenreGroup, typeof GENRES>()
    for (const genre of GENRES) {
      const list = map.get(genre.group) ?? []
      list.push(genre)
      map.set(genre.group, list)
    }
    return [...map.entries()]
  }, [])

  function toggle(name: string) {
    onChange(
      selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name],
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-signal-border bg-signal-panel-soft p-4">
      {selected.map((name) => (
        <input key={name} type="hidden" name="genres" value={name} />
      ))}
      <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
        {groups.map(([group, items]) => (
          <div key={group}>
            <p className="mb-1.5 text-[0.66rem] font-medium uppercase tracking-[0.16em] text-signal-dim">
              {GENRE_GROUP_LABELS[group]}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((genre) => {
                const active = selected.includes(genre.name)
                return (
                  <button
                    key={genre.slug}
                    type="button"
                    onClick={() => toggle(genre.name)}
                    className={
                      active
                        ? 'cursor-pointer rounded-full bg-signal-ink px-3 py-1 text-xs font-medium text-[#fbf9f5]'
                        : 'cursor-pointer rounded-full border border-signal-border bg-signal-bg/60 px-3 py-1 text-xs text-signal-muted transition-colors hover:border-signal-ink hover:text-signal-ink'
                    }
                  >
                    {genre.name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
