import { NextResponse } from 'next/server'
import { z } from 'zod'

import { getCurrentUser, isEditorRole } from '@/lib/auth/session'
import { env } from '@/lib/env'
import { GENRES } from '@/lib/genres'
import { findAnime } from '@/lib/integrations/anilist'
import { findAlbum } from '@/lib/integrations/lastfm'
import { getMovieDetail, searchMovies } from '@/lib/integrations/tmdb'
import { saveRemoteImage } from '@/lib/uploads'

export const runtime = 'nodejs'
export const maxDuration = 60

const reviewSchema = z.object({
  artist: z.string().trim().min(1, '请填写艺人'),
  albumTitle: z.string().trim().min(1, '请填写专辑名'),
  year: z.string().trim().optional(),
})

const titleSchema = z.object({
  title: z.string().trim().min(1, '请填写作品名'),
})

const ANILIST_GENRE_ZH: Record<string, string> = {
  Action: '动作',
  Adventure: '冒险',
  Comedy: '搞笑',
  Drama: '剧情',
  Fantasy: '奇幻',
  Horror: '恐怖',
  Mahou: '魔法',
  Mecha: '机甲',
  Music: '音乐',
  Mystery: '悬疑',
  Psychological: '心理',
  Romance: '恋爱',
  'Sci-Fi': '科幻',
  'Slice of Life': '日常',
  Sports: '运动',
  Supernatural: '超自然',
  Thriller: '惊悚',
}

const KNOWN_GENRE_NAMES = new Set(GENRES.map((g) => g.name))

function mapGenres(raw: string[], extraMap?: Record<string, string>): string[] {
  const matched: string[] = []
  for (const name of raw) {
    const mapped = extraMap?.[name] ?? name
    if (KNOWN_GENRE_NAMES.has(mapped) && !matched.includes(mapped)) {
      matched.push(mapped)
    }
  }
  return matched.slice(0, 5)
}

function clampScore(value: number | null | undefined): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  return Math.round(Math.min(10, Math.max(0, value)) * 10) / 10
}

export async function POST(
  request: Request,
  context: { params: Promise<{ kind: string }> },
) {
  const user = await getCurrentUser()
  if (!user || !isEditorRole(user.role)) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: '无权限' } }, { status: 403 })
  }

  const { kind } = await context.params
  const body = await request.json().catch(() => null)

  if (kind === 'review') {
    const parsed = reviewSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: parsed.error.issues[0]?.message ?? '参数错误' } },
        { status: 400 },
      )
    }
    if (!env.LASTFM_API_KEY) {
      return NextResponse.json(
        { error: { code: 'NO_LASTFM_KEY', message: '未配置 LASTFM_API_KEY，请先在 .env 中设置' } },
        { status: 503 },
      )
    }

    const album = await findAlbum(parsed.data.artist, parsed.data.albumTitle)
    if (!album) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Last.fm 未匹配到该专辑，请检查艺人或专辑拼写' } },
        { status: 404 },
      )
    }

    const coverImage = album.coverImageUrl ? await saveRemoteImage(album.coverImageUrl) : undefined
    const year = parsed.data.year?.trim() || album.releaseDate?.match(/\b(19|20)\d{2}\b/)?.[0]

    return NextResponse.json({
      source: 'Last.fm',
      draft: {
        artist: album.artistName,
        albumTitle: album.albumName,
        year,
        releaseDate: year ? `${year}-01-01` : undefined,
        tracks: album.trackNames.join('\n'),
        coverImage,
      },
    })
  }

  if (kind === 'anime') {
    const parsed = titleSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: parsed.error.issues[0]?.message ?? '参数错误' } },
        { status: 400 },
      )
    }

    const anime = await findAnime(parsed.data.title)
    if (!anime) {
      return NextResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'AniList 未直接匹配到（中文名可试试日文/英文原名，或改用「拉取 + AI 写初稿」自动翻译检索）',
          },
        },
        { status: 404 },
      )
    }

    const [coverImage, backgroundImage] = await Promise.all([
      anime.coverImage ? saveRemoteImage(anime.coverImage) : Promise.resolve(undefined),
      anime.bannerImage ? saveRemoteImage(anime.bannerImage) : Promise.resolve(undefined),
    ])

    return NextResponse.json({
      source: 'AniList',
      draft: {
        title: parsed.data.title,
        studio: anime.studio ?? undefined,
        releaseDate: anime.releaseDate ?? undefined,
        score: anime.averageScore != null ? clampScore(anime.averageScore / 10) : undefined,
        genres: mapGenres(anime.genres, ANILIST_GENRE_ZH),
        coverImage,
        backgroundImage,
      },
    })
  }

  if (kind === 'movie') {
    const parsed = titleSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: parsed.error.issues[0]?.message ?? '参数错误' } },
        { status: 400 },
      )
    }
    if (!env.TMDB_API_KEY) {
      return NextResponse.json(
        {
          error: {
            code: 'NO_TMDB_KEY',
            message: '未配置 TMDB_API_KEY（请在 .env 中配置），或先使用「拉取 + AI 写初稿」兜底生成',
          },
        },
        { status: 503 },
      )
    }

    const candidates = await searchMovies(parsed.data.title)
    if (candidates.length === 0) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'TMDB 未检索到该电影，请检查片名' } },
        { status: 404 },
      )
    }

    const detail = await getMovieDetail(candidates[0].id)
    if (!detail) {
      return NextResponse.json(
        { error: { code: 'TMDB_DETAIL_FAILED', message: '获取 TMDB 电影详情失败' } },
        { status: 502 },
      )
    }

    const [coverImage, backgroundImage] = await Promise.all([
      detail.posterUrl ? saveRemoteImage(detail.posterUrl) : Promise.resolve(undefined),
      detail.backdropUrl ? saveRemoteImage(detail.backdropUrl) : Promise.resolve(undefined),
    ])

    return NextResponse.json({
      source: 'TMDB',
      draft: {
        title: detail.title || parsed.data.title,
        director: detail.director ?? undefined,
        actors: detail.actors.slice(0, 5).join('，'),
        region: detail.region ?? undefined,
        releaseDate: detail.releaseDate ?? undefined,
        score: clampScore(detail.voteAverage),
        genres: mapGenres(detail.genres),
        coverImage,
        backgroundImage,
      },
    })
  }

  return NextResponse.json({ error: { code: 'INVALID_KIND', message: '不支持的类型' } }, { status: 400 })
}
