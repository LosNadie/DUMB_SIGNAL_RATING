/**
 * API-route body helpers: every write endpoint accepts both JSON and
 * FormData (the admin forms post multipart, the React islands post JSON).
 */

export interface ParsedBody {
  json: Record<string, unknown> | null
  form: FormData | null
}

export async function parseBody(request: Request): Promise<ParsedBody> {
  const contentType = request.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      const json = (await request.json()) as unknown
      return { json: typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null, form: null }
    } catch {
      return { json: null, form: null }
    }
  }
  if (
    contentType.includes('multipart/form-data') ||
    contentType.includes('application/x-www-form-urlencoded')
  ) {
    try {
      const form = await request.formData()
      return { json: null, form }
    } catch {
      return { json: null, form: null }
    }
  }
  // Try JSON first as a fallback, then FormData.
  try {
    const json = (await request.json()) as unknown
    return { json: typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null, form: null }
  } catch {
    try {
      const form = await request.formData()
      return { json: null, form }
    } catch {
      return { json: null, form: null }
    }
  }
}

export function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean)
  if (typeof value === 'string' && value.trim()) return [value.trim()]
  return []
}

/** Split a comma / Chinese-comma / newline separated field. */
export function commaList(value: unknown): string[] {
  return asString(value)
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function asNumber(value: unknown): number | string {
  if (typeof value === 'number') return value
  return asString(value)
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export function errorJson(code: string, message: string, status: number, fields?: Record<string, string[]>): Response {
  return json({ error: { code, message, ...(fields ? { fields } : {}) } }, status)
}

/** Only allow same-site relative redirects (same rule as the old actions). */
export function safeNext(next: unknown, fallback: string): string {
  const value = asString(next)
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback
  return value
}
