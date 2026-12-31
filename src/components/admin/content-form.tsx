'use client'

import { lazy, Suspense, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { AiAssist } from '@/components/admin/ai-assist'
import { ImageUploader } from '@/components/admin/image-uploader'
import { Button } from '@/components/ui/button'
import { FieldError, Input, Label, Textarea } from '@/components/ui/input'
import { GENRE_GROUP_LABELS, GENRES, type GenreGroup } from '@/lib/genres'
import type { AiDraft, ContentFormValues } from '@/types/content'

const RichEditor = lazy(() =>
  import('@/components/admin/rich-editor').then((mod) => ({ default: mod.RichEditor })),
)

export type ContentKind = 'review' | 'anime' | 'movie'

export type { ContentFormValues }

const ENDPOINTS: Record<ContentKind, string> = {
  review: '/api/admin/reviews',
  anime: '/api/admin/anime',
  movie: '/api/admin/movies',
}

const BASE_PATHS: Record<ContentKind, string> = {
  review: '/admin/reviews',
  anime: '/admin/anime',
  movie: '/admin/movies',
}

/** Text inputs the AI draft can fill. All of them are controlled state. */
interface FieldState {
  slug: string
  title: string
  artist: string
  albumTitle: string
  label: string
  studio: string
  director: string
  region: string
  actorsText: string
  releaseDate: string
  score: string
  tracksText: string
  mvUrl: string
  excerpt: string
}

function initialFields(values?: ContentFormValues): FieldState {
  return {
    slug: values?.slug ?? '',
    title: values?.title ?? '',
    artist: values?.artist ?? '',
    albumTitle: values?.albumTitle ?? '',
    label: values?.label ?? '',
    studio: values?.studio ?? '',
    director: values?.director ?? '',
    region: values?.region ?? '',
    actorsText: values?.actors?.join('，') ?? '',
    releaseDate: (values?.releaseDate ?? '').slice(0, 10),
    score: values?.score !== undefined ? String(values.score) : '8.5',
    tracksText: values?.tracks?.join('\n') ?? '',
    mvUrl: values?.mvUrl ?? '',
    excerpt: values?.excerpt ?? '',
  }
}

function asText(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

/** AI returns `tracks`/`actors` either pre-joined or as an array. */
function asListText(value: unknown, separator: string): string | undefined {
  if (Array.isArray(value)) {
    const items = value.map((entry) => String(entry).trim()).filter(Boolean)
    return items.length > 0 ? items.join(separator) : undefined
  }
  return typeof value === 'string' && value.trim() ? value : undefined
}

/** `<input type="date">` only accepts `YYYY-MM-DD`; AI may send `YYYY`. */
function asDateInput(value: unknown): string | undefined {
  const raw = asText(value)?.trim()
  if (!raw) return undefined
  if (/^\d{4}$/.test(raw)) return `${raw}-01-01`
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10)
  return undefined
}

export function ContentForm({ kind, values }: { kind: ContentKind; values?: ContentFormValues }) {
  const [fields, setFields] = useState<FieldState>(() => initialFields(values))
  const [genres, setGenres] = useState<string[]>(values?.genres ?? [])
  const [contentHtml, setContentHtml] = useState(values?.contentHtml ?? '')
  const [coverImage, setCoverImage] = useState(values?.coverImage ?? '')
  const [backgroundImage, setBackgroundImage] = useState(values?.backgroundImage ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const setField = <K extends keyof FieldState>(key: K, value: FieldState[K]) =>
    setFields((prev) => ({ ...prev, [key]: value }))

  /**
   * Applies an AI draft to every controlled field in one pass, so every input
   * (artist, album, label, title, studio, director, region, actors, date,
   * score, tracks, MV, excerpt, cover, genres) and the TipTap body re-render
   * immediately with the generated values.
   */
  function applyDraft(next: AiDraft) {
    // The music endpoint returns the article body as `description`; anime /
    // movie return `content`. Accept either so the editor is never left empty.
    const nextContent = asText(next.content) ?? asText(next.description)

    setFields((prev) => ({
      ...prev,
      artist: asText(next.artist) ?? prev.artist,
      albumTitle: asText(next.albumTitle) ?? prev.albumTitle,
      label: asText(next.label) ?? prev.label,
      title: asText(next.title) ?? prev.title,
      studio: asText(next.studio) ?? prev.studio,
      director: asText(next.director) ?? prev.director,
      region: asText(next.region) ?? prev.region,
      actorsText: asListText(next.actors, '，') ?? prev.actorsText,
      releaseDate: asDateInput(next.releaseDate) ?? asDateInput(next.year) ?? prev.releaseDate,
      score: next.score !== undefined && next.score !== null ? String(next.score) : prev.score,
      tracksText: asListText(next.tracks, '\n') ?? prev.tracksText,
      mvUrl: asText(next.mvUrl) ?? prev.mvUrl,
      excerpt: asText(next.excerpt) ?? prev.excerpt,
    }))

    if (nextContent) setContentHtml(nextContent)
    if (asText(next.coverImage)) setCoverImage(asText(next.coverImage) as string)
    if (asText(next.backgroundImage)) setBackgroundImage(asText(next.backgroundImage) as string)
    if (next.genres?.length) setGenres(next.genres)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    // The clicked button is the single source of truth for the target status.
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const submitStatus = submitter?.value === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'

    const body = new FormData(form)
    body.set('status', submitStatus)

    setPending(true)
    setError(null)
    setFieldErrors({})
    try {
      const response = await fetch(ENDPOINTS[kind], { method: 'POST', body })
      const data = (await response.json().catch(() => null)) as
        | { ok?: true; id?: number; redirectTo?: string; status?: string }
        | { error?: { message?: string; fields?: Record<string, string[] | string> } }
        | null

      if (!response.ok || !data || !('ok' in data) || !data.ok) {
        const payload = (data as { error?: { message?: string; fields?: Record<string, string[] | string> } } | null)?.error
        const message = payload?.message ?? '保存失败'
        const nextFieldErrors: Record<string, string> = {}
        for (const [key, value] of Object.entries(payload?.fields ?? {})) {
          const first = Array.isArray(value) ? value[0] : value
          if (first) nextFieldErrors[key] = String(first)
        }
        setError(message)
        setFieldErrors(nextFieldErrors)
        toast.error(message)
        return
      }

      toast.success(submitStatus === 'PUBLISHED' ? '已发布' : '草稿已保存')
      const redirectTo = data.redirectTo ?? `${BASE_PATHS[kind]}/${data.id}?saved=1`
      window.location.assign(redirectTo)
    } catch {
      setError('网络异常，请稍后重试')
      toast.error('网络异常，请稍后重试')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form
        onSubmit={handleSubmit}
        onKeyDown={(event) => {
          // Enter inside a single-line field must not implicitly hit "发布".
          const target = event.target as HTMLElement
          if (event.key === 'Enter' && target.tagName === 'INPUT') event.preventDefault()
        }}
        className="space-y-8"
      >
        {values?.id && <input type="hidden" name="id" value={values.id} />}

        <section className="grid gap-5 sm:grid-cols-2">
          {kind === 'review' ? (
            <>
              <div>
                <Label htmlFor="artist">艺人</Label>
                <Input
                  id="artist"
                  name="artist"
                  value={fields.artist}
                  onChange={(event) => setField('artist', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.artist}</FieldError>
              </div>
              <div>
                <Label htmlFor="albumTitle">专辑名</Label>
                <Input
                  id="albumTitle"
                  name="albumTitle"
                  value={fields.albumTitle}
                  onChange={(event) => setField('albumTitle', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.albumTitle}</FieldError>
              </div>
              <div>
                <Label htmlFor="label">厂牌</Label>
                <Input
                  id="label"
                  name="label"
                  value={fields.label}
                  onChange={(event) => setField('label', event.target.value)}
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
                  value={fields.title}
                  onChange={(event) => setField('title', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.title}</FieldError>
              </div>
              <div>
                <Label htmlFor="studio">制作公司</Label>
                <Input
                  id="studio"
                  name="studio"
                  value={fields.studio}
                  onChange={(event) => setField('studio', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.studio}</FieldError>
              </div>
            </>
          ) : (
            <>
              <div>
                <Label htmlFor="title">片名</Label>
                <Input
                  id="title"
                  name="title"
                  value={fields.title}
                  onChange={(event) => setField('title', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.title}</FieldError>
              </div>
              <div>
                <Label htmlFor="director">导演</Label>
                <Input
                  id="director"
                  name="director"
                  value={fields.director}
                  onChange={(event) => setField('director', event.target.value)}
                  required
                />
                <FieldError>{fieldErrors.director}</FieldError>
              </div>
              <div>
                <Label htmlFor="region">地区</Label>
                <Input
                  id="region"
                  name="region"
                  value={fields.region}
                  onChange={(event) => setField('region', event.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="actorsText">演员（逗号分隔）</Label>
                <Input
                  id="actorsText"
                  name="actorsText"
                  value={fields.actorsText}
                  onChange={(event) => setField('actorsText', event.target.value)}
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
              value={fields.releaseDate}
              onChange={(event) => setField('releaseDate', event.target.value)}
            />
            <FieldError>{fieldErrors.releaseDate}</FieldError>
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
              inputMode="decimal"
              value={fields.score}
              onChange={(event) => setField('score', event.target.value)}
              required
            />
            <FieldError>{fieldErrors.score}</FieldError>
          </div>

          <div>
            <Label htmlFor="slug">Slug（留空自动生成）</Label>
            <Input
              id="slug"
              name="slug"
              value={fields.slug}
              onChange={(event) => setField('slug', event.target.value)}
              placeholder="自动生成"
            />
            <FieldError>{fieldErrors.slug}</FieldError>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <ImageUploader
            name="coverImage"
            label="封面图"
            defaultValue={coverImage}
            onValueChange={setCoverImage}
          />
          <ImageUploader
            name="backgroundImage"
            label="背景图（可选）"
            defaultValue={backgroundImage}
            onValueChange={setBackgroundImage}
          />
        </section>

        {kind === 'review' && (
          <section className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="tracksText">曲目（每行一首）</Label>
              <Textarea
                id="tracksText"
                name="tracksText"
                rows={5}
                value={fields.tracksText}
                onChange={(event) => setField('tracksText', event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="mvUrl">MV 链接（可选）</Label>
              <Input
                id="mvUrl"
                name="mvUrl"
                value={fields.mvUrl}
                onChange={(event) => setField('mvUrl', event.target.value)}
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
            value={fields.excerpt}
            onChange={(event) => setField('excerpt', event.target.value)}
          />
        </section>

        <section>
          <Label>正文</Label>
          <Suspense
            fallback={
              <div className="min-h-[300px] border border-signal-border bg-signal-panel p-4 text-xs text-signal-dim">
                编辑器加载中…
              </div>
            }
          >
            <RichEditor
              name="contentHtml"
              value={contentHtml}
              onChangeValue={setContentHtml}
              placeholder="开始写作…"
            />
          </Suspense>
          <FieldError>{fieldErrors.contentHtml}</FieldError>
        </section>

        <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-3 border-t border-signal-border bg-signal-bg/95 py-3 backdrop-blur sm:py-4">
          <Button
            type="submit"
            name="status"
            value="PUBLISHED"
            disabled={pending}
            className="h-11 px-6 sm:h-10 sm:px-5"
          >
            {pending ? '保存中…' : '发布收藏'}
          </Button>
          <Button
            type="submit"
            name="status"
            value="DRAFT"
            variant="outline"
            disabled={pending}
            className="h-11 px-6 sm:h-10 sm:px-5"
          >
            保存草稿
          </Button>
          {values?.id && <span className="text-xs text-signal-dim">正在编辑 #{values.id}</span>}
          {error && <span className="text-xs font-medium text-accent-terracotta">{error}</span>}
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
