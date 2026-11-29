export function isStrongETag(tag: unknown): tag is string {
  return typeof tag === 'string' && /^"[\x21\x23-\x7e\x80-\xff]*"$/.test(tag)
}

/** These headers describe the representation. Lengths, digests and response headers belong to the old bytes. */
export function textObjectHeaders(raw: object, metadataPrefix = '', additional: string[] = []) {
  const names = [
    'content-type',
    'cache-control',
    'content-disposition',
    'content-language',
    'content-encoding',
    'expires',
    ...additional,
  ]
  const result: Record<string, string> = {}
  for (const [name, value] of Object.entries(raw)) {
    const key = name.toLowerCase()
    if (names.includes(key) || (metadataPrefix && key.startsWith(metadataPrefix))) result[key] = String(value)
  }
  return result
}

export function canWriteUtf8(content: string, mime?: string, encoding?: string) {
  if (encoding && encoding.toLowerCase() !== 'identity') return false
  const charset = mime?.match(/;\s*charset\s*=\s*["']?([^;"'\s]+)/i)?.[1]?.toLowerCase()
  return (
    !charset ||
    ['utf-8', 'utf8'].includes(charset) ||
    (['us-ascii', 'ascii'].includes(charset) && Buffer.byteLength(content) === content.length)
  )
}

export function encodeTags(tags: { Key?: string; Value?: string }[]) {
  return (
    tags
      .map(({ Key, Value }) => {
        if (Key === undefined || Value === undefined) throw new Error('Invalid object tag')
        return encodeURIComponent(Key) + '=' + encodeURIComponent(Value)
      })
      .join('&') || undefined
  )
}
