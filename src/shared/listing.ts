import type { BucketTextTarget } from './bucketText'

interface BucketIdentity {
  Name: string
  CreationDate?: string | number | Date
}

export interface RepositoryBucket extends BucketIdentity {
  Location: number
  id: number
  name: string
  private: boolean
}

export type ListedBucket = RepositoryBucket | (BucketIdentity & { Location: string | null })

export function isRepositoryBucket(bucket: ListedBucket): bucket is RepositoryBucket {
  return typeof bucket.Location === 'number' && 'id' in bucket && typeof bucket.id === 'number'
}

// Recursive listings only promise the fields needed to schedule a file download.
export interface DownloadListingItem {
  key: string
  fileName: string
  isDir: false
  url?: string
  downloadUrl?: string
}

export interface ListedFile {
  Key?: string
  key: string
  fileName: string
  isDir: boolean
  isImage: boolean
  checked: boolean
  url: string
  fileSize?: number
  formatedTime?: string
  textTarget?: BucketTextTarget
  downloadUrl?: string
  sha?: string
}

export interface ListingItems {
  buckets: ListedBucket
  files: ListedFile
  download: DownloadListingItem
}

export type ListingKind = keyof ListingItems
export type StreamListingKind = Exclude<ListingKind, 'buckets'>

/** Shared by listing commands, incremental pages, invoke results and cancellation. */
export interface ListingRequest<K extends ListingKind = ListingKind> {
  /** New for each consumer generation, including navigation back to the same prefix. */
  requestId: string
  /** The manager's account alias; never credentials. */
  accountId: string
  provider: string
  bucketName: string
  prefix: string
  kind: K
}

export interface ListingData<K extends ListingKind> {
  /** One provider page (or one paginated invoke response), never an accumulated stream. */
  fullList: ListingItems[K][]
  success: boolean
  finished?: boolean
  isTruncated?: boolean
  nextMarker?: string | number
}

export const listingCompletion = {
  complete: { phase: 'complete', success: true, finished: true },
  error: { phase: 'error', success: false, finished: true, error: 'LISTING_FAILED' },
  cancelled: { phase: 'cancelled', success: false, finished: true },
} as const

type ListingCompletion = (typeof listingCompletion)[keyof typeof listingCompletion]

export type ListingResult<K extends ListingKind> = ListingRequest<K> & ListingData<K> & ListingCompletion

/** Stream completion/error/cancellation carries no items; only pages carry new objects. */
export type ListingUpdate<K extends ListingKind> = ListingRequest<K> & {
  sequence: number
  /** Number of unique objects sent so far, including this page. */
  total: number
} & ({ phase: 'page'; finished: false; success: false; items: ListingItems[K][] } | (ListingCompletion & { items: [] }))

export const LISTING_PAGE_ITEMS = 500
/** UTF-8 JSON item payload budget; request metadata and IPC framing are additional. */
export const LISTING_PAGE_BYTES = 256 * 1024
export const LISTING_PROGRESS_INTERVAL_MS = 50
export const LISTING_ACK_TIMEOUT_MS = 30_000

/** Keys are opaque, case-sensitive provider paths, scoped by the request identity. First occurrence wins. */
export function listingItemKey(item: unknown): string {
  if (!item || typeof item !== 'object' || !('key' in item) || typeof item.key !== 'string')
    throw new Error('Missing provider listing key')
  return item.key
}

export const listingChannels = (kind: ListingRequest['kind']) => ({
  cancel: kind === 'download' ? 'cancelDownloadLoadingFileList' : 'cancelLoadingFileList',
  result: kind === 'download' ? 'refreshDownloadFileTransferList' : 'refreshFileTransferList',
  ack: kind === 'download' ? 'ackDownloadFileListPage' : 'ackFileListPage',
})

export function isListingRequest(value: unknown): value is ListingRequest {
  if (!value || typeof value !== 'object') return false
  const request = value as ListingRequest
  return (
    ['requestId', 'accountId', 'provider', 'bucketName', 'prefix'].every(
      key => typeof request[key as keyof ListingRequest] === 'string',
    ) &&
    !!request.requestId &&
    !!request.accountId &&
    !!request.provider &&
    ['files', 'download', 'buckets'].includes(request.kind)
  )
}

export function sameListingRequest(expected: ListingRequest, value: unknown): value is ListingRequest {
  return (
    isListingRequest(value) &&
    (['requestId', 'accountId', 'provider', 'bucketName', 'prefix', 'kind'] as const).every(
      key => expected[key] === value[key],
    )
  )
}
