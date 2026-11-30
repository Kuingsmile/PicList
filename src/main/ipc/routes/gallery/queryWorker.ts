import { once } from 'node:events'
import { Worker } from 'node:worker_threads'

import type { GalleryQuery } from '#/galleryQuery'
import { rawFileDate } from '#/utils/fileSort'

// Plugin records can include image bytes and arbitrary metadata. Copy only query inputs.
function queryFields(item: ImgInfo) {
  const { id, fileName, imgUrl, type, galleryTags, extname, isDir, createdAt, updatedAt } = item
  return {
    id: id!,
    fileName,
    imgUrl,
    type,
    galleryTags,
    extname,
    isDir,
    createdAt,
    updatedAt,
    sortDate: rawFileDate(item),
  }
}

export type SnapshotRow = ReturnType<typeof queryFields>

export type QueryWorkerMessage =
  | { revision: number; rows: SnapshotRow[] }
  | { revision: number; query: GalleryQuery; cancelled: Int32Array<SharedArrayBuffer> }

interface Request {
  query: GalleryQuery
  resolve: (result: string | null) => void
  reject: (error: unknown) => void
  cancelled: Int32Array<SharedArrayBuffer>
  interruptRegex?: () => void
}

class SnapshotWorker {
  private worker: Worker
  private stopped = new AbortController()
  private records?: WeakRef<ImgInfo[]>
  private revision = 0
  private nextOffset = 0

  constructor(file: string) {
    this.worker = new Worker(file)
    this.worker.once('error', () => this.stopped.abort())
    this.worker.once('exit', () => this.stopped.abort())
  }

  get closed() {
    return this.stopped.signal.aborted
  }

  close() {
    void this.worker.terminate()
  }

  private async send(message: QueryWorkerMessage) {
    this.worker.postMessage(message)
    const [reply] = await once(this.worker, 'message', { signal: this.stopped.signal })
    return reply as string | null
  }

  async run(records: ImgInfo[], request: Request) {
    this.worker.ref()
    try {
      // DBStore replaces the collection on commit or refresh. Acknowledge each batch
      // before copying the next so even the first snapshot yields the main event loop.
      if (this.records?.deref() !== records) {
        this.records = new WeakRef(records)
        this.revision++
        this.nextOffset = 0
      }
      while (this.nextOffset < Math.max(1, records.length)) {
        if (Atomics.load(request.cancelled, 0)) return null
        const rows = records.slice(this.nextOffset, this.nextOffset + 512).map(queryFields)
        await this.send({ revision: this.revision, rows })
        this.nextOffset += 512
      }
      if (Atomics.load(request.cancelled, 0)) return null
      const { query, cancelled } = request
      // A single user-entered regex can stall V8 inside RegExp.test. Preserve the hard deadline.
      if (query.name || query.url) request.interruptRegex = () => this.close()
      const timeout = request.interruptRegex && setTimeout(request.interruptRegex, 5000)
      try {
        return await this.send({ revision: this.revision, query, cancelled })
      } finally {
        clearTimeout(timeout)
        request.interruptRegex = undefined
      }
    } finally {
      this.worker.unref()
    }
  }
}

export class GalleryQueryWorker {
  private worker?: SnapshotWorker
  private pending = new Map<number, Request>()
  private running = false

  constructor(
    private file: string,
    private readRecords: () => Promise<ImgInfo[]>,
  ) {}

  query(sender: number, query: GalleryQuery) {
    const previous = this.pending.get(sender)
    if (previous) {
      Atomics.store(previous.cancelled, 0, 1)
      previous.interruptRegex?.()
      previous.resolve(null)
      this.pending.delete(sender)
    }
    return new Promise<string | null>((resolve, reject) => {
      this.pending.set(sender, { query, resolve, reject, cancelled: new Int32Array(new SharedArrayBuffer(4)) })
      if (!this.running) void this.drain()
    })
  }

  private async drain() {
    this.running = true
    for (const [sender, request] of this.pending) {
      try {
        const records = await this.readRecords()
        if (this.pending.get(sender) !== request) continue
        if (!this.worker || this.worker.closed) this.worker = new SnapshotWorker(this.file)
        request.resolve(await this.worker.run(records, request))
      } catch (error) {
        this.worker?.close()
        this.worker = undefined
        request.reject(error)
      } finally {
        if (this.pending.get(sender) === request) this.pending.delete(sender)
      }
    }
    this.running = false
  }
}
