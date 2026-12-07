import { isBucketTextFile } from '#/bucketText'
import { audioExt, videoExt } from '#/mediaExtensions'
import { getProviderCapabilities } from '#/providerCapabilities'
import { formatEndpoint } from '#/utils/url'

import { getAuthHeader } from './digestAuth'

export type PreviewKind = 'image' | 'audio' | 'video' | 'markdown' | 'text' | 'pdf'

export function usesSignedObjectUrl(provider: string, signingEnabled: boolean, privateRepo = false): boolean {
  if (provider === 'github' && privateRepo) return true
  // WebDAV authenticates requests to the endpoint separately.
  return provider !== 'webdavplist' && signingEnabled && getProviderCapabilities(provider).supportsPresignedUrl
}

export function getBucketPreviewKind(item: {
  fileName?: string
  isDir?: boolean
  isImage?: boolean
}): PreviewKind | undefined {
  if (item.isDir) return undefined
  const fileName = (item.fileName ?? '').toLowerCase()
  const dotIndex = fileName.lastIndexOf('.')
  const extension = dotIndex > 0 ? fileName.slice(dotIndex) : ''
  if (item.isImage) return 'image'
  if (extension === '.pdf') return 'pdf'
  if (extension === '.md' || extension === '.markdown') return 'markdown'
  if (isBucketTextFile(fileName)) return 'text'
  if (videoExt.includes(extension)) return 'video'
  if (audioExt.includes(extension)) return 'audio'
  return undefined
}

interface WebdavCredentials {
  authType?: string
  username: string
  password: string
}

export interface PreviewSource {
  url: string
  mimeType?: string
  showLoading?: boolean
  prepareSave?: () => Promise<boolean>
  save?: (content: string, original: string) => Promise<boolean | undefined>
  resolveUrl?: (signal: AbortSignal) => Promise<string | undefined>
  read?: () => Promise<Uint8Array | undefined>
  webdav?: WebdavCredentials
}

export function webdavPreviewSource(
  url: string,
  key: string,
  config: WebdavCredentials & { endpoint: string; sslEnabled: boolean },
  useOrigin = false,
): PreviewSource {
  const endpoint = config?.endpoint && formatEndpoint(config.endpoint, config.sslEnabled)
  const server = endpoint ? URL.parse(endpoint) : null
  if (!useOrigin) {
    const publicUrl = URL.parse(url)
    if (!publicUrl || !/^https?:$/.test(publicUrl.protocol)) throw new Error('Invalid WebDAV preview URL')
    if (publicUrl.origin !== server?.origin) return { url }
  }
  if (!server) throw new Error('Invalid WebDAV endpoint')
  return {
    url: endpoint.replace(/\/+$/, '') + '/' + key.split('/').map(encodeURIComponent).join('/'),
    webdav: { authType: config.authType, username: config.username, password: config.password },
  }
}

export function getPreviewReferrerPolicy(url: string): ReferrerPolicy | undefined {
  // Imgur rejects loopback referrers sent by the development renderer.
  return /^https?:\/\/i\.imgur\.com\//i.test(url) ? 'no-referrer' : undefined
}

export async function fetchPreviewResponse(
  url: string,
  signal: AbortSignal,
  webdav?: WebdavCredentials,
  cache: RequestCache = 'default',
) {
  const headers: Record<string, string> = {}
  if (webdav) {
    if (webdav.authType === 'digest') {
      // Digest must sign the same encoded path and query that will actually be requested.
      const target = new URL(url)
      const authorization = await getAuthHeader(
        'GET',
        target.origin,
        target.pathname + target.search,
        webdav.username,
        webdav.password,
        signal,
      )
      if (authorization) headers.Authorization = authorization
    } else {
      const credentials = new TextEncoder().encode(`${webdav.username}:${webdav.password}`)
      headers.Authorization = `Basic ${btoa(String.fromCharCode(...credentials))}`
    }
  }
  signal.throwIfAborted()
  const response = await fetch(url, { headers, signal, cache })
  if (!response.ok) {
    await response.body?.cancel()
    throw new Error(`Failed to load preview (HTTP ${response.status})`)
  }
  return response
}

export function decodePreviewText(bytes: Uint8Array) {
  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    return { text, bom, editable: !text.includes('\0') }
  } catch {
    return { text: new TextDecoder().decode(bytes), bom: false, editable: false }
  }
}

export async function loadFilePreview(kind: PreviewKind, source: PreviewSource, signal: AbortSignal) {
  signal.throwIfAborted()
  const media = kind === 'image' || kind === 'audio' || kind === 'video'
  let blob: Blob
  if (source.read) {
    const bytes = await source.read()
    signal.throwIfAborted()
    if (!bytes) throw new Error('Failed to read preview content')
    blob = new Blob([new Uint8Array(bytes)], { type: source.mimeType })
  } else {
    const url = source.resolveUrl ? await source.resolveUrl(signal) : source.url
    signal.throwIfAborted()
    if (!url || url === 'error') throw new Error('Failed to resolve preview URL')
    if (media && !source.webdav) return url
    const response = await fetchPreviewResponse(url, signal, source.webdav, source.save ? 'no-cache' : 'default')
    blob = await response.blob()
  }
  if (kind === 'pdf') {
    // Only hand PDF bytes to Chromium. A login/error HTML response must never become renderer content.
    if (!(await blob.slice(0, 1024).text()).includes('%PDF-')) throw new Error('Invalid PDF')
    return blob.slice(0, blob.size, 'application/pdf')
  }
  if (!media) return decodePreviewText(new Uint8Array(await blob.arrayBuffer()))
  return source.mimeType && !/^(image|audio|video)\//.test(blob.type) ? blob.slice(0, blob.size, source.mimeType) : blob
}
