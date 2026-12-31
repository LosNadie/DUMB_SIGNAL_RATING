import { asNumber, asString, asStringArray, commaList, parseBody, type ParsedBody } from '@/lib/api/body'

/**
 * Shared extraction of admin content-form payloads (FormData or JSON) into
 * flat string/number/arrays maps, so the three save endpoints stay small.
 * Field names match `components/admin/content-form.tsx` exactly.
 */

export interface AdminPayload {
  id?: number
  slug: string
  title: string
  excerpt: string
  contentHtml: string
  coverImage: string
  backgroundImage: string
  score: string | number
  status: string
  releaseDate: string
  genres: string[]
  // review-only
  artist: string
  albumTitle: string
  label: string
  tracks: string[]
  mvUrl: string
  // anime-only
  studio: string
  // movie-only
  director: string
  actors: string[]
  region: string
}

export async function readAdminPayload(request: Request): Promise<AdminPayload | null> {
  const { json: body, form }: ParsedBody = await parseBody(request)
  if (!body && !form) return null

  const get = (key: string): unknown =>
    body ? body[key] : (form?.get(key) ?? undefined)
  const getAll = (key: string): string[] => {
    if (body) {
      const value = body[key]
      if (Array.isArray(value)) return value.map(String)
      if (typeof value === 'string' && value.trim()) return [value]
      return []
    }
    return (form?.getAll(key) ?? [])
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean)
  }
  const list = (key: string): string[] => {
    if (body) {
      const value = body[key]
      if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean)
      if (typeof value === 'string' && value.trim()) {
        return value.split(/[,，\n]/).map((item) => item.trim()).filter(Boolean)
      }
      return []
    }
    // FormData: prefer the joined text field, fall back to repeated keys.
    const text = asString(form?.get(`${key}Text`))
    return text ? commaList(text) : getAll(key)
  }

  const idRaw = get('id')
  const id = typeof idRaw === 'number' ? idRaw : Number(asString(idRaw)) || undefined

  return {
    id: id && Number.isInteger(id) && id > 0 ? id : undefined,
    slug: asString(get('slug')),
    title: asString(get('title')),
    excerpt: asString(get('excerpt')),
    contentHtml: asString(get('contentHtml')),
    coverImage: asString(get('coverImage')),
    backgroundImage: asString(get('backgroundImage')),
    score: asNumber(get('score')),
    status: asString(get('status')),
    releaseDate: asString(get('releaseDate')),
    genres: body ? asStringArray(get('genres')) : getAll('genres'),
    artist: asString(get('artist')),
    albumTitle: asString(get('albumTitle')),
    label: asString(get('label')),
    tracks: list('tracks'),
    mvUrl: asString(get('mvUrl')),
    studio: asString(get('studio')),
    director: asString(get('director')),
    actors: list('actors'),
    region: asString(get('region')),
  }
}
