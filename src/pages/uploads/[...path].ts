import type { APIRoute } from 'astro'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'

import { uploadDirectory } from '@/lib/uploads'

const SAFE_NAME = /^[A-Za-z0-9_-]+\.(webp|jpg|jpeg|png|gif)$/

const CONTENT_TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
}

/**
 * Serves uploaded media from UPLOAD_DIR (`data/uploads`).
 * Single-segment names only, strict regex, path-resolved traversal guard.
 */
export const GET: APIRoute = async ({ params }) => {
  const segments = String(params.path ?? '').split('/')
  const filename = segments.join('/')

  if (segments.length !== 1 || !SAFE_NAME.test(filename)) {
    return new Response('Not found', { status: 404 })
  }

  const root = uploadDirectory()
  const filePath = path.join(root, filename)
  if (!path.resolve(filePath).startsWith(path.resolve(root))) {
    return new Response('Not found', { status: 404 })
  }

  try {
    const info = await stat(filePath)
    if (!info.isFile()) return new Response('Not found', { status: 404 })

    const extension = filename.split('.').pop() ?? ''
    const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream

    return new Response(stream, {
      headers: {
        'Content-Type': CONTENT_TYPES[extension] ?? 'application/octet-stream',
        'Content-Length': String(info.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
