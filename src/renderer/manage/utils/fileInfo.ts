import { formatFileSize } from '@/manage/utils/filePresentation'
import { fileDate, fileSize, fileType, parseFileDate } from '#/utils/fileSort'
import { isUrl } from '#/utils/url'

export interface FileInfoEntry {
  id: string
  rawKey: string
  labelKey: string
  value: string
  secondary?: string
  copyValue: string
  mono?: boolean
  openableUrl?: string
}

export interface FileInfoViewModel {
  fileName: string
  objectKey: string
  isDir: boolean
  extension: string
  mimeType: string
  sizeBytes: number | undefined
  formattedSize: string
  exactBytes: string
  dimensions: { width: number; height: number } | undefined
  timestamp?: FileInfoEntry
  storageClass: string
  primaryBrowserUrl?: string
  links: FileInfoEntry[]
  general: FileInfoEntry[]
  extra: FileInfoEntry[]
}

export interface JsonToken {
  type: 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punctuation'
  text: string
}

/** UI-only or internal PicList plumbing keys excluded from the human-readable Details view. */
const INTERNAL_KEYS = new Set(['checked', 'match', 'isdir', 'isimage', 'texttarget'])

/** Link keys ordered by priority; matched against normalized key names (lowercased, underscores stripped). */
const LINK_KEYS = ['url', 'rawurl', 'downloadurl', 'htmlurl', 'giturl', 'page', 'deleteurl', 'delete', 'urlpath']

/** Aliases whose value is already represented by a canonical General field. */
const REDUNDANT_NAME_KEYS = new Set(['filename', 'name', 'basename'])
const REDUNDANT_KEY_KEYS = new Set(['key', 'path'])
const REDUNDANT_SIZE_KEYS = new Set(['filesize', 'size', 'fsize'])
const TIMESTAMP_FIELDS = [
  ['updatedAt', 'updatedat'],
  ['lastModified', 'lastmodified'],
  ['LastModified', 'lastmodified'],
  ['mtime', 'lastmodified'],
  ['mtimeMs', 'lastmodified'],
  ['lastmod', 'lastmodified'],
  ['createdAt', 'createdat'],
  ['putTime', 'puttime'],
  ['datetime', 'datetime'],
  ['created_at', 'createdat'],
  ['time', 'time'],
] as const
const REDUNDANT_MIME_KEYS = new Set(['mimetype', 'mime'])
const INTEGRITY_KEYS = ['etag', 'sha', 'hash', 'md5']

export function normalizeMetadataKey(key: string): string {
  return key.replaceAll('_', '').toLowerCase()
}

export function isHttpUrl(value: unknown): boolean {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim()) && isUrl(value)
}

function isNonEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim() !== ''
  if (typeof value === 'number') return Number.isFinite(value)
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length > 0
  return true
}

function formatByteCount(bytes: number): string {
  return `${bytes.toLocaleString()} B`
}

function formatReadableSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  return formatFileSize(bytes) || '0 B'
}

function formatOwner(owner: unknown): string {
  if (!owner || typeof owner !== 'object') return String(owner ?? '')
  const record = owner as Record<string, unknown>
  const displayName = record.DisplayName ?? record.displayName ?? record.name
  const id = record.ID ?? record.id
  if (displayName && id && String(displayName) !== String(id)) return `${String(displayName)} (${String(id)})`
  if (displayName) return String(displayName)
  if (id) return String(id)
  return JSON.stringify(owner, null, 2)
}

function formatExtraValue(normalizedKey: string, value: unknown): { value: string; secondary?: string; mono: boolean } {
  if (value instanceof Date) {
    return { value: value.toLocaleString(), mono: false }
  }
  if (typeof value === 'boolean') {
    return { value: String(value), mono: true }
  }
  if (typeof value === 'number') {
    if (normalizedKey === 'bandwidth' && Number.isFinite(value) && value >= 0) {
      return { value: formatReadableSize(value), secondary: formatByteCount(value), mono: false }
    }
    if (
      (normalizedKey.endsWith('timems') || normalizedKey === 'birthtimems') &&
      Number.isFinite(value) &&
      value > 1e11
    ) {
      return { value: new Date(value).toLocaleString(), mono: false }
    }
    return { value: String(value), mono: true }
  }
  if (typeof value === 'string') {
    if (
      ['atime', 'ctime', 'birthtime', 'createdat', 'updatedat'].includes(normalizedKey) &&
      !Number.isNaN(Date.parse(value))
    ) {
      return { value: new Date(value).toLocaleString(), mono: false }
    }
    return { value, mono: isHttpUrl(value) || value.includes('/') || value.length > 24 }
  }
  if (value !== null && typeof value === 'object') {
    return { value: JSON.stringify(value, null, 2), mono: true }
  }
  return { value: String(value), mono: true }
}

export function extractFileInfo(
  info: Record<string, any> | null | undefined,
  options: { inferMimeType?: (fileName: string) => string | undefined } = {},
): FileInfoViewModel {
  const source = info ?? {}
  const entries = Object.entries(source)
  const byNormalized = new Map<string, [string, unknown][]>()
  const deletionUrls = new Set<string>()
  for (const [key, value] of entries) {
    const norm = normalizeMetadataKey(key)
    if ((norm === 'delete' || norm === 'deleteurl') && typeof value === 'string') deletionUrls.add(value.trim())
    const bucket = byNormalized.get(norm)
    if (bucket) bucket.push([key, value])
    else byNormalized.set(norm, [[key, value]])
  }

  const pickFirst = (...normalizedKeys: string[]): { rawKey: string; value: unknown } | undefined => {
    for (const norm of normalizedKeys) {
      const candidates = byNormalized.get(norm)
      if (!candidates) continue
      for (const [rawKey, value] of candidates) {
        if (isNonEmptyValue(value)) return { rawKey, value }
      }
    }
    return undefined
  }

  const isDir = Boolean(source.isDir)
  const fileName = String(source.fileName || source.name || source.basename || source.key || '')
  const objectKey = String(source.key ?? source.Key ?? '')
  const extension = isDir ? '' : (fileType(source) ?? '')

  // Media type: prefer provider value, fallback to inferred MIME for files.
  const rawMime = pickFirst('mimetype', 'mime')
  const rawType = pickFirst('type')
  const typeLooksLikeMime = typeof rawType?.value === 'string' && rawType.value.includes('/')
  const inferredMime = !isDir && fileName ? options.inferMimeType?.(fileName) : undefined
  const mimeType = isDir
    ? ''
    : String(rawMime?.value ?? (typeLooksLikeMime ? rawType?.value : undefined) ?? inferredMime ?? '')

  // Size
  const sizeBytes = fileSize(source)
  const formattedSize = sizeBytes !== undefined ? formatReadableSize(sizeBytes) : ''
  const exactBytes = sizeBytes !== undefined ? formatByteCount(sizeBytes) : ''

  // Dimensions (e.g. SM.MS, Imgur)
  const width = Number(source.width)
  const height = Number(source.height)
  const dimensions =
    !isDir && Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
      ? { width: Math.round(width), height: Math.round(height) }
      : undefined

  // Storage class
  const storageClassMatch = pickFirst('storageclass')
  const storageClass = storageClassMatch ? String(storageClassMatch.value) : ''

  // Track which raw keys have been consumed so `extra` contains zero duplicates.
  const consumedNormalized = new Set<string>(INTERNAL_KEYS)

  // Links section
  const links: FileInfoEntry[] = []
  const seenUrls = new Set<string>()
  function browserUrl(value: unknown) {
    if (typeof value !== 'string') return undefined
    const url = value.trim()
    return isHttpUrl(url) && !deletionUrls.has(url) ? url : undefined
  }

  for (const normKey of LINK_KEYS) {
    const candidates = byNormalized.get(normKey)
    if (!candidates) continue
    for (const [rawKey, value] of candidates) {
      consumedNormalized.add(normKey)
      if (typeof value !== 'string' || !value.trim()) continue
      const trimmed = value.trim()
      if (seenUrls.has(trimmed)) continue
      seenUrls.add(trimmed)
      links.push({
        id: `link:${rawKey}`,
        rawKey,
        labelKey: normKey,
        value: trimmed,
        copyValue: trimmed,
        mono: true,
        openableUrl: browserUrl(trimmed),
      })
    }
  }
  // If provider also returned `link` equal to `url` (e.g. Imgur), consume it; otherwise add it to links.
  const linkAlias = pickFirst('link')
  if (linkAlias && typeof linkAlias.value === 'string') {
    consumedNormalized.add('link')
    const trimmed = linkAlias.value.trim()
    if (trimmed && !seenUrls.has(trimmed)) {
      seenUrls.add(trimmed)
      links.push({
        id: `link:${linkAlias.rawKey}`,
        rawKey: linkAlias.rawKey,
        labelKey: 'link',
        value: trimmed,
        copyValue: trimmed,
        mono: true,
        openableUrl: browserUrl(trimmed),
      })
    }
  }

  // General section
  const general: FileInfoEntry[] = []

  if (fileName) {
    general.push({
      id: 'general:fileName',
      rawKey: 'fileName',
      labelKey: 'filename',
      value: fileName,
      copyValue: fileName,
      mono: true,
    })
    for (const k of REDUNDANT_NAME_KEYS) {
      const candidate = pickFirst(k)
      if (!candidate || String(candidate.value) === fileName) consumedNormalized.add(k)
    }
  }

  if (objectKey) {
    general.push({
      id: 'general:key',
      rawKey: 'key',
      labelKey: 'key',
      value: objectKey,
      copyValue: objectKey,
      mono: true,
    })
    for (const k of REDUNDANT_KEY_KEYS) {
      const candidate = pickFirst(k)
      if (!candidate || String(candidate.value) === objectKey || String(candidate.value) === fileName) {
        consumedNormalized.add(k)
      }
    }
  }

  if (mimeType) {
    general.push({
      id: 'general:mimeType',
      rawKey: rawMime?.rawKey ?? 'mimeType',
      labelKey: 'mimetype',
      value: mimeType,
      copyValue: mimeType,
      mono: true,
    })
    for (const k of REDUNDANT_MIME_KEYS) consumedNormalized.add(k)
    if (typeLooksLikeMime) consumedNormalized.add('type')
  }

  if (sizeBytes !== undefined) {
    general.push({
      id: 'general:fileSize',
      rawKey: 'fileSize',
      labelKey: 'filesize',
      value: formattedSize,
      secondary: sizeBytes > 0 ? exactBytes : undefined,
      copyValue: String(sizeBytes),
      mono: false,
    })
    for (const k of REDUNDANT_SIZE_KEYS) consumedNormalized.add(k)
  } else if (isDir) {
    for (const k of REDUNDANT_SIZE_KEYS) consumedNormalized.add(k)
  }

  if (dimensions) {
    const dimText = `${dimensions.width} × ${dimensions.height} px`
    general.push({
      id: 'general:dimensions',
      rawKey: 'dimensions',
      labelKey: 'dimensions',
      value: dimText,
      copyValue: `${dimensions.width}x${dimensions.height}`,
      mono: false,
    })
    consumedNormalized.add('width')
    consumedNormalized.add('height')
  }

  const timestamps: FileInfoEntry[] = []
  const seenTimes = new Set<string>()
  const consumedTimeFields = new Set<string>()
  for (const [rawKey, labelKey] of TIMESTAMP_FIELDS) {
    const raw = source[rawKey]
    if (raw === undefined || raw === null || raw === '') continue
    const millis = fileDate({ [rawKey]: raw }) ?? parseFileDate(raw)
    if (millis === undefined) continue
    consumedTimeFields.add(rawKey)
    const event = `${labelKey}:${millis}`
    if (seenTimes.has(event)) continue
    seenTimes.add(event)
    const value = new Date(millis).toLocaleString()
    timestamps.push({ id: `general:${rawKey}`, rawKey, labelKey, value, copyValue: value })
  }
  const formattedTime = source.formatedTime
  if (typeof formattedTime === 'string' && formattedTime.trim()) {
    consumedTimeFields.add('formatedTime')
    if (!timestamps.some(entry => entry.value === formattedTime)) {
      timestamps.push({
        id: 'general:formatedTime',
        rawKey: 'formatedTime',
        labelKey: 'time',
        value: formattedTime,
        copyValue: formattedTime,
      })
    }
  }
  general.push(...timestamps)

  if (storageClass) {
    general.push({
      id: 'general:storageClass',
      rawKey: storageClassMatch!.rawKey,
      labelKey: 'storageclass',
      value: storageClass,
      copyValue: storageClass,
      mono: true,
    })
    consumedNormalized.add('storageclass')
  }

  // Integrity hashes (ETag, SHA, Hash, MD5) — deduplicate identical values across aliases.
  const seenHashes = new Set<string>()
  for (const normKey of INTEGRITY_KEYS) {
    const match = pickFirst(normKey)
    if (!match) continue
    const val = String(match.value).trim()
    consumedNormalized.add(normKey)
    if (!val || seenHashes.has(val)) continue
    seenHashes.add(val)
    general.push({
      id: `general:${match.rawKey}`,
      rawKey: match.rawKey,
      labelKey: normKey,
      value: val,
      copyValue: val,
      mono: true,
    })
  }

  const ownerMatch = pickFirst('owner')
  if (ownerMatch) {
    const formatted = formatOwner(ownerMatch.value)
    consumedNormalized.add('owner')
    if (formatted) {
      general.push({
        id: `general:${ownerMatch.rawKey}`,
        rawKey: ownerMatch.rawKey,
        labelKey: 'owner',
        value: formatted,
        copyValue: formatted,
        mono: formatted.includes('{'),
      })
    }
  }

  // Extra provider-specific metadata (everything meaningful not yet shown).
  const extra: FileInfoEntry[] = []
  const seenExtraNorm = new Set<string>()
  for (const [rawKey, value] of entries) {
    const norm = normalizeMetadataKey(rawKey)
    if (consumedNormalized.has(norm) || consumedTimeFields.has(rawKey) || seenExtraNorm.has(norm)) continue
    if (!isNonEmptyValue(value)) continue
    // Avoid repeating deletehash if Imgur copied it into `sha` already? Keep deletehash visible since its label is meaningful!
    seenExtraNorm.add(norm)
    const formatted = formatExtraValue(norm, value)
    extra.push({
      id: `extra:${rawKey}`,
      rawKey,
      labelKey: norm,
      value: formatted.value,
      secondary: formatted.secondary,
      copyValue: typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value),
      mono: formatted.mono,
      openableUrl: browserUrl(value),
    })
  }
  extra.sort((a, b) => a.rawKey.localeCompare(b.rawKey))

  return {
    fileName,
    objectKey,
    isDir,
    extension,
    mimeType,
    sizeBytes,
    formattedSize,
    exactBytes,
    dimensions,
    timestamp: timestamps[0],
    storageClass,
    primaryBrowserUrl: browserUrl(source.url),
    links,
    general,
    extra,
  }
}

const JSON_TOKEN_REGEX =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\b(null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:]|\s+)/g

/** Tokenizes formatted JSON for safe, v-html-free syntax highlighting. */
export function tokenizeJson(json: string): JsonToken[] {
  const tokens: JsonToken[] = []
  let lastIndex = 0
  for (const match of json.matchAll(JSON_TOKEN_REGEX)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      tokens.push({ type: 'punctuation', text: json.slice(lastIndex, index) })
    }
    if (match[1] !== undefined) {
      if (match[2] !== undefined) {
        tokens.push({ type: 'key', text: match[1] })
        tokens.push({ type: 'punctuation', text: match[2] })
      } else {
        tokens.push({ type: 'string', text: match[1] })
      }
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'boolean', text: match[3] })
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'null', text: match[4] })
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'number', text: match[5] })
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'punctuation', text: match[6] })
    }
    lastIndex = index + match[0].length
  }
  if (lastIndex < json.length) {
    tokens.push({ type: 'punctuation', text: json.slice(lastIndex) })
  }
  return tokens
}
