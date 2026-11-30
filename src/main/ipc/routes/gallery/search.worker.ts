import { parentPort } from 'node:worker_threads'

import type { GalleryQuery, GalleryQueryResult } from '#/galleryQuery'
import { galleryTagKey, normalizeGalleryTags } from '#/galleryTags'
import { compareFileValues, type FileSortValue, fileType, parseFileDate } from '#/utils/fileSort'

import type { QueryWorkerMessage, SnapshotRow } from './queryWorker'

function pattern(text: string) {
  if (!text) return
  try {
    return new RegExp(text, 'u')
  } catch {
    return /(?!)/
  }
}

function indexRow(item: SnapshotRow) {
  // A missing creation time compares equal to any other time in the legacy tie-breaker.
  // Filtering a previously sorted list can then differ from sorting the filtered input.
  if (!Number.isFinite(item.createdAt) || (item.fileName !== undefined && typeof item.fileName !== 'string')) {
    canReuseOrder = false
  }
  const tags = normalizeGalleryTags(item.galleryTags)
  const tagKeys = tags.map(label => {
    const key = galleryTagKey(label)
    if (!labels.has(key)) labels.set(key, label)
    return key
  })
  return {
    id: item.id,
    name: item.fileName,
    url: item.imgUrl,
    provider: item.type,
    createdAt: item.createdAt,
    updatedAt: new Date(item.updatedAt).getTime(),
    time: parseFileDate(item.sortDate),
    ext: fileType(item),
    tags: tags.join(', '),
    tagKeys,
  }
}

type IndexedRow = ReturnType<typeof indexRow>
let revision = 0
let canReuseOrder = true
const records: IndexedRow[] = []
const labels = new Map<string, string>()
let sortedLabels: string[] | undefined
// Reuse complete orders when a filter changes or the user toggles direction.
// Selection and translated provider names are specific to the request.
const orders = new Map<string, IndexedRow[]>()

function queryGallery(query: GalleryQuery, cancelled: Int32Array<SharedArrayBuffer>): GalleryQueryResult | null {
  const name = pattern(query.name)
  const url = pattern(query.url)
  const tag = query.tag && galleryTagKey(query.tag)
  const providers = new Set(query.providers)
  const selected = new Set(query.selected)
  const checkDate = query.start !== -Infinity || query.end !== Infinity
  const orderKey =
    canReuseOrder && query.sort !== 'check' && query.sort !== 'provider'
      ? `${query.sort}/${query.ascending}`
      : undefined
  const ordered = orderKey ? orders.get(orderKey) : undefined
  const matches: IndexedRow[] = []
  for (const item of ordered ?? records) {
    if (Atomics.load(cancelled, 0)) return null
    if (providers.size && !providers.has(item.provider ?? '')) continue
    if (tag === '' && item.tagKeys.length) continue
    if (tag && !item.tagKeys.includes(tag)) continue
    if (checkDate && !(item.updatedAt >= query.start && item.updatedAt < query.end)) continue
    if (name && !(item.name && name.test(item.name))) continue
    if (url && !(item.url && url.test(item.url))) continue
    matches.push(item)
  }
  const sortValue = (item: IndexedRow): FileSortValue => {
    switch (query.sort) {
      case 'provider':
        return query.providerNames[item.provider ?? ''] || item.provider
      case 'check':
        return Number(selected.has(item.id))
      default:
        return item[query.sort]
    }
  }
  if (!ordered) {
    const ascending = query.sort === 'check' ? false : query.ascending
    // V8's sort is synchronous. Unwind an obsolete sort before serving the next descriptor.
    try {
      matches.sort((a, b) => {
        if (Atomics.load(cancelled, 0)) throw cancelled
        return compareFileValues(sortValue(a), sortValue(b), ascending) || b.createdAt - a.createdAt
      })
    } catch (error) {
      if (error === cancelled) return null
      throw error
    }
    if (orderKey && matches.length === records.length) {
      if (orders.size === 2) orders.delete(orders.keys().next().value!)
      orders.set(orderKey, matches)
    }
  }
  sortedLabels ??= [...labels.values()].sort((a, b) => a.localeCompare(b))
  return { ids: matches.map(item => item.id), total: records.length, tags: sortedLabels }
}

parentPort!.on('message', (message: QueryWorkerMessage) => {
  if ('rows' in message) {
    if (revision !== message.revision) {
      revision = message.revision
      canReuseOrder = true
      records.length = 0
      labels.clear()
      orders.clear()
      sortedLabels = undefined
    }
    for (const row of message.rows) records.push(indexRow(row))
    parentPort!.postMessage(null)
  } else {
    if (revision !== message.revision) throw new Error('Gallery snapshot changed')
    const result = queryGallery(message.query, message.cancelled)
    if (!result || Atomics.load(message.cancelled, 0)) return parentPort!.postMessage(null)
    // Relay one string through main without materializing thousands of IDs on its event loop.
    parentPort!.postMessage(JSON.stringify(result))
  }
})
