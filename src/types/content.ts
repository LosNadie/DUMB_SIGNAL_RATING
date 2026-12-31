import type { SessionUser } from './auth'

/**
 * Shared content / API contracts (frozen in Round 1).
 *
 * Rules:
 *  - No Prisma types anywhere: `score` is always a plain `number`
 *    (the old `Prisma.Decimal` becomes SQLite REAL).
 *  - Dates are `Date | string | null`: Drizzle `integer({ mode: 'timestamp' })`
 *    returns `Date`, while JSON responses carry ISO strings. Render code must
 *    normalise via `new Date(value)` before calling date helpers.
 *  - Field names mirror the old Prisma selects 1:1 so components keep working.
 */

// ---------------------------------------------------------------------------
// Enums / unions
// ---------------------------------------------------------------------------

export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type ContentType = 'review' | 'anime' | 'movie'
export type CategoryAccent = 'music' | 'anime' | 'movie'
export type FeaturedCategory = 'MUSIC' | 'ANIME' | 'MOVIE'
export type SearchType = 'all' | 'music' | 'anime' | 'movie'
export type CommentTarget = 'REVIEW' | 'ANIME' | 'MOVIE'

export type DateLike = Date | string | null | undefined

// ---------------------------------------------------------------------------
// Shared value objects
// ---------------------------------------------------------------------------

export interface GenreDto {
  name: string
  slug: string
}

export interface AuthorSummary {
  username: string
}

export interface AlbumSummary {
  id: number
  title: string
  artist: string
  coverImage: string | null
  releaseDate: DateLike
  genres: GenreDto[]
  /** Present on detail / admin reads. */
  label?: string | null
  description?: string | null
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  pageCount: number
  hasPrevious: boolean
  hasNext: boolean
}

/** Back-compat alias for `Paginated<T>` from `lib/pagination`. */
export type Paginated<T> = PaginatedResult<T>

// ---------------------------------------------------------------------------
// Public catalog DTOs
// ---------------------------------------------------------------------------

export interface ReviewCardItem {
  id: number
  slug: string
  title: string
  excerpt: string | null
  tracks?: string[]
  coverImage: string | null
  score: number
  publishedAt: DateLike
  views: number
  album: AlbumSummary
  author: AuthorSummary
}

export interface ReviewDetail extends ReviewCardItem {
  contentHtml: string
  tracks: string[]
  mvUrl: string | null
  backgroundImage: string | null
  updatedAt: DateLike
}

export interface AnimeCardItem {
  id: number
  slug: string
  title: string
  excerpt: string | null
  coverImage: string | null
  backgroundImage: string | null
  score: number
  studio: string
  releaseDate: DateLike
  publishedAt: DateLike
  views: number
  genres: GenreDto[]
  author: AuthorSummary
}

export interface AnimeDetail extends AnimeCardItem {
  contentHtml: string
  updatedAt: DateLike
}

export interface MovieCardItem {
  id: number
  slug: string
  title: string
  excerpt: string | null
  coverImage: string | null
  backgroundImage: string | null
  score: number
  director: string
  actors: string[]
  region: string | null
  releaseDate: DateLike
  publishedAt: DateLike
  views: number
  genres: GenreDto[]
  author: AuthorSummary
}

export interface MovieDetail extends MovieCardItem {
  contentHtml: string
  updatedAt: DateLike
}

export type ReviewCard = ReviewCardItem
export type AnimeCard = AnimeCardItem
export type MovieCard = MovieCardItem

/** Sitemap entry returned by `list*Slugs()`. */
export interface SlugEntry {
  slug: string
  updatedAt: Date
}

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

export interface CommentUser {
  id: number
  username: string
  avatar: string | null
}

export interface CommentNode {
  id: number
  content: string
  parentId: number | null
  createdAt: DateLike
  user: CommentUser
  replies: CommentNode[]
}

/** Legacy alias used by `CommentSection`. */
export type CommentView = CommentNode

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export interface SearchResultItem {
  id: number
  type: Exclude<SearchType, 'all'>
  title: string
  meta: string
  excerpt: string | null
  imageUrl: string | null
  path: string
  score: number
  publishedAt: DateLike
}

export type SearchResult = SearchResultItem

// ---------------------------------------------------------------------------
// Home page
// ---------------------------------------------------------------------------

export interface HomeFeedItem {
  id: number
  category: FeaturedCategory
  title: string
  meta: string
  imageUrl: string
  path: string
  score: number
  genres: string[]
  timestamp: number
}

export type FeaturedContent = HomeFeedItem

export interface HomeStats {
  music: number
  anime: number
  movie: number
}

export interface HomeData {
  featured: HomeFeedItem[]
  latestByCategory: {
    music: HomeFeedItem | null
    anime: HomeFeedItem | null
    movie: HomeFeedItem | null
  }
  counts: HomeStats
}

// ---------------------------------------------------------------------------
// Admin list rows
// ---------------------------------------------------------------------------

export interface AdminReviewRow {
  id: number
  slug: string
  title: string
  status: ContentStatus
  score: number
  coverImage: string | null
  publishedAt: DateLike
  updatedAt: DateLike
  album: { title: string; artist: string; coverImage: string | null }
}

export interface AdminAnimeRow {
  id: number
  slug: string
  title: string
  status: ContentStatus
  score: number
  coverImage: string | null
  publishedAt: DateLike
  updatedAt: DateLike
  studio: string
}

export interface AdminMovieRow {
  id: number
  slug: string
  title: string
  status: ContentStatus
  score: number
  coverImage: string | null
  publishedAt: DateLike
  updatedAt: DateLike
  director: string
}

// ---------------------------------------------------------------------------
// Admin editable records (`getAdmin*` → `ContentForm` values)
// ---------------------------------------------------------------------------

export interface AdminReviewEditable {
  id: number
  slug: string
  title: string
  excerpt: string | null
  contentHtml: string
  coverImage: string | null
  backgroundImage: string | null
  tracks: string[]
  mvUrl: string | null
  score: number
  status: ContentStatus
  album: {
    artist: string
    title: string
    releaseDate: DateLike
    label: string | null
    genres: GenreDto[]
  }
}

export interface AdminAnimeEditable {
  id: number
  slug: string
  title: string
  excerpt: string | null
  contentHtml: string
  coverImage: string | null
  backgroundImage: string | null
  score: number
  studio: string
  releaseDate: DateLike
  status: ContentStatus
  genres: GenreDto[]
}

export interface AdminMovieEditable {
  id: number
  slug: string
  title: string
  excerpt: string | null
  contentHtml: string
  coverImage: string | null
  backgroundImage: string | null
  score: number
  director: string
  actors: string[]
  region: string | null
  releaseDate: DateLike
  status: ContentStatus
  genres: GenreDto[]
}

/** `ContentFormValues` in `components/admin/content-form.tsx` is assignable to this. */
export interface ContentFormValues {
  id?: number
  slug?: string
  title?: string
  excerpt?: string
  contentHtml?: string
  coverImage?: string
  backgroundImage?: string
  score?: number
  status?: ContentStatus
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

// ---------------------------------------------------------------------------
// AI drafts (admin assist endpoints) — mirror the request/response of
// `lib/integrations/assist/*` and the form's `AiDraft`.
// ---------------------------------------------------------------------------

/**
 * Review draft. Note the historical mismatch: the AI endpoint returns the
 * article body as `description`, while the form reads `content`. Both are
 * declared here and both are optional so either side can be consumed.
 */
export interface ReviewDraft {
  title?: string
  artist?: string
  albumTitle?: string
  label?: string
  /** `YYYY` or `YYYY-MM-DD`. */
  releaseDate?: string
  year?: string
  score?: number
  genres?: string[]
  /** AI returns a pre-joined text list; form state uses string[]. */
  tracks?: string | string[]
  excerpt?: string
  /** AI-generated HTML body (Last.fm-locked review mode). */
  description?: string
  /** Form-compatible alias of `description`. */
  content?: string
  coverImage?: string
  backgroundImage?: string
  mvUrl?: string
  rawAlbumMeta?: Record<string, unknown>
}

export interface AnimeDraft {
  title?: string
  content?: string
  description?: string
  excerpt?: string
  score?: number
  studio?: string
  genres?: string[]
  releaseDate?: string
  coverImage?: string
  backgroundImage?: string
}

export interface MovieDraft {
  title?: string
  content?: string
  description?: string
  excerpt?: string
  score?: number
  director?: string
  /** AI returns a comma separated list; form state uses string[]. */
  actors?: string | string[]
  genres?: string[]
  region?: string
  releaseDate?: string
  coverImage?: string
  backgroundImage?: string
}

export type AiDraft = ReviewDraft & AnimeDraft & MovieDraft

// ---------------------------------------------------------------------------
// API response envelopes
// ---------------------------------------------------------------------------

export interface ApiErrorResponse {
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
}

export interface AuthResponse {
  ok: true
  user: SessionUser
  redirectTo: string
}

export interface SaveContentResponse {
  ok: true
  id: number
  slug: string
  status: ContentStatus
  redirectTo: string
}

export interface UploadResponse {
  url: string
}

export interface HealthResponse {
  status: 'ok' | 'degraded'
  db: 'up' | 'down'
}

export interface ViewsResponse {
  ok: boolean
}

export interface CommentResponse {
  ok: true
  /** True when an existing top-level comment was updated instead of created. */
  updated?: boolean
}

export interface DeleteResponse {
  ok: true
}

/** Request body of `POST /api/views` and `POST /api/comments` target fields. */
export interface ViewsRequest {
  type: ContentType
  id: number
}

// ---------------------------------------------------------------------------
// Page view-models consumed by Astro pages (Round 2)
// ---------------------------------------------------------------------------

/**
 * Aggregates for `/admin` — expected from
 * `getAdminDashboard()` in `src/server/content-service.ts`.
 */
export interface AdminDashboardData {
  reviews: number
  anime: number
  movies: number
  /** Reviews whose status is DRAFT. */
  drafts: number
  users: number
  comments: number
  latest: {
    id: number
    title: string
    status: ContentStatus
    updatedAt: DateLike
    views: number
  }[]
}

/** One comment on `/profile`, with its target resolved. */
export interface ProfileCommentItem {
  id: number
  content: string
  createdAt: DateLike
  review: { slug: string; title: string } | null
  anime: { slug: string; title: string } | null
  movie: { slug: string; title: string } | null
}

/** One authored review on `/profile`. */
export interface ProfileReviewItem {
  id: number
  slug: string
  title: string
  publishedAt: DateLike
  status: ContentStatus
}

/**
 * `/profile` view-model — expected from
 * `getProfileData(userId, role)` in `src/server/content-service.ts`.
 * `reviews` is always `[]` for `USER` accounts.
 */
export interface ProfileData {
  comments: ProfileCommentItem[]
  reviews: ProfileReviewItem[]
}
