import { constants } from 'node:fs'
import { open } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { pipeline } from 'node:stream/promises'

import mime from 'mime'

/** Ignore unsupported units and multipart requests. A valid range outside the file gets a 416. */
export function singleByteRange(header: string | undefined, size: number) {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/i)
  if (!match || (!match[1] && !match[2])) return
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  return start > end ? 'unsatisfiable' : { start, end }
}

/** The caller validates the canonical path against the preview root before opening it. */
export async function streamPreviewFile(filePath: string, request: IncomingMessage, response: ServerResponse) {
  const file = await open(filePath, constants.O_RDONLY | (constants.O_NOFOLLOW || 0) | (constants.O_NONBLOCK || 0))
  try {
    const stat = await file.stat()
    if (!stat.isFile()) throw new Error('Not a regular preview file')
    if (response.destroyed) return
    const tag = `"${stat.ino}-${stat.size}-${stat.mtimeMs}-${stat.ctimeMs}"`
    response.setHeader('ETag', `W/${tag}`)
    response.setHeader('Cache-Control', 'no-cache')
    response.setHeader('Accept-Ranges', 'bytes')
    const validators = request.headers['if-none-match']?.split(',').map(value => value.trim())
    if (validators?.some(value => value === '*' || value === tag || value === `W/${tag}`)) {
      response.writeHead(304).end()
      return
    }

    // The metadata-based ETag is weak and cannot satisfy an If-Range condition.
    const range =
      request.method === 'GET' && !request.headers['if-range']
        ? singleByteRange(request.headers.range, stat.size)
        : undefined
    if (range === 'unsatisfiable') {
      response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end()
      return
    }
    if (range) {
      response.statusCode = 206
      response.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${stat.size}`)
    }
    response.setHeader('Content-Type', mime.getType(filePath) || 'application/octet-stream')
    response.setHeader('Content-Length', range ? range.end - range.start + 1 : stat.size)
    if (request.method === 'HEAD' || stat.size === 0) {
      response.end()
      return
    }
    // Backpressure bounds the buffer and pipeline destroys the input on disconnect.
    const bounds = range ?? { start: 0, end: stat.size - 1 }
    await pipeline(file.createReadStream({ ...bounds, highWaterMark: 64 * 1024 }), response)
  } finally {
    await file.close()
  }
}
