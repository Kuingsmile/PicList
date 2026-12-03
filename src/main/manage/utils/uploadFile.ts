import { createHash, randomUUID } from 'node:crypto'
import { createReadStream, type ReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import http from 'node:http'
import https from 'node:https'
import path from 'node:path'
import type { Duplex } from 'node:stream'
import { finished } from 'node:stream/promises'

import type { TransferOutcome, UploadFile } from '#/types/transferTasks'

import UpDownTaskQueue from '../datastore/upDownTaskQueue'
import {
  transferAccountId,
  type TransferContext,
  TransferError,
  type TransferLimits,
  type TransferResources,
  transferScheduler,
} from '../transferScheduler'

export const MIB = 1024 * 1024
const hash = (values: unknown[]) => createHash('sha256').update(JSON.stringify(values)).digest('hex')
const activeUploads = new Map<string, Promise<TransferOutcome<'upload'>>>()

export interface UploadBatch<F extends UploadFile = UploadFile> {
  fileArray: F[]
  accountId?: string
  signal?: AbortSignal
}

interface UploadBatchOptions {
  provider: string
  // Fallback identity for direct adapter calls. Hashed before use, never logged.
  account: unknown[]
  normalizeKey?: boolean
  maxFileSize?: number
  accountConcurrency?: number
  memory?: (file: UploadFile) => number
  multipart?: { minPartSize: number; maxParts: number; maxConcurrency?: number }
}

interface UploadContext extends TransferContext {
  id: string
  progress: (percent: number) => void
}

export function uploadResources(
  file: UploadFile,
  options: UploadBatchOptions,
  limits: TransferLimits,
): TransferResources {
  if (options.maxFileSize !== undefined && file.fileSize > options.maxFileSize) throw new TransferError('size')
  if (options.multipart) {
    const partSize = Math.max(options.multipart.minPartSize, Math.ceil(file.fileSize / options.multipart.maxParts))
    // Include one look-ahead part plus stream/chunk copying overhead.
    const slots = Math.min(
      limits.multipartConcurrency,
      options.multipart.maxConcurrency ?? Infinity,
      limits.globalConcurrency,
      limits.accountConcurrency,
      Math.max(1, Math.floor(limits.memoryBytes / partSize) - 2),
      Math.max(1, Math.ceil(file.fileSize / partSize)),
    )
    return { slots, partSize, memoryBytes: Math.max(MIB, (slots + 2) * Math.min(file.fileSize, partSize)) }
  }
  return { slots: 1, memoryBytes: Math.ceil(options.memory?.(file) ?? MIB) }
}

export async function scheduleUploadBatch<F extends UploadFile>(
  config: UploadBatch<F>,
  options: UploadBatchOptions,
  upload: (file: F, context: UploadContext) => Promise<void>,
): Promise<boolean> {
  const store = UpDownTaskQueue.getInstance()
  const accountId = transferAccountId(options.provider, config.accountId ?? options.account)
  const promises: Promise<TransferOutcome<'upload'>>[] = []
  const queued = new Map<string, { id: string; file: F }>()
  const tasks: IUploadTask[] = []
  for (const input of config.fileArray) {
    const file = { ...input, key: options.normalizeKey ? input.key.replace(/^\/+/, '') : input.key }
    const identity = `${accountId}:${hash([options.account, file.bucketName, file.region, file.githubBranch, file.key, path.resolve(file.filePath)])}`
    const existing = activeUploads.get(identity)
    if (existing) {
      promises.push(existing)
      continue
    }
    if (queued.has(identity)) continue
    const id = `${identity}:${randomUUID()}`
    queued.set(identity, { id, file })
    tasks.push({
      id,
      accountId: config.accountId ?? accountId,
      provider: options.provider,
      progress: 0,
      status: 'queuing',
      sourceFileName: file.fileName,
      sourceFilePath: file.filePath,
      targetFilePath: file.key,
      targetFileBucket: file.bucketName,
      targetFileRegion: file.region,
    })
  }
  store.addUploadTasks(tasks)
  for (const [identity, { id, file }] of queued) {
    const promise = transferScheduler
      .schedule({
        kind: 'upload',
        id,
        accountId,
        accountConcurrency: options.accountConcurrency,
        signal: config.signal,
        prepare: async () => {
          const info = await stat(file.filePath)
          if (!info.isFile()) throw new TransferError('unsupported')
          file.fileSize = info.size
        },
        resources: limits => uploadResources(file, options, limits),
        onStart: () => store.updateUploadTask({ id, status: 'uploading' }),
        onCancel: () => store.updateUploadTask({ id, cancelRequested: true }),
        run: async context => {
          // The file may have changed while queued. Recheck before creating a stream or buffer.
          const info = await stat(file.filePath).catch(() => {
            throw new TransferError('file')
          })
          if (!info.isFile() || info.size !== file.fileSize) throw new TransferError('file')
          context.signal.throwIfAborted()
          await upload(file, {
            ...context,
            id,
            progress: percent => {
              if (!context.signal.aborted && Number.isFinite(percent)) {
                store.updateUploadTask({ id, progress: Math.max(0, Math.min(99, Math.floor(percent))) })
              }
            },
          })
        },
        onFinish: outcome => {
          store.updateUploadTask({
            id,
            status: outcome.status,
            progress: outcome.success ? 100 : 0,
            response: outcome,
            finishTime: new Date().toLocaleString(),
          })
        },
      })
      .finally(() => activeUploads.delete(identity))
    activeUploads.set(identity, promise)
    promises.push(promise)
  }
  return (await Promise.all(promises)).every(result => result.success)
}

// COS has no AbortSignal option and cancelTask suppresses its completion callback.
// Isolate its transport per job instead, so aborted requests still settle the SDK promise.
export function createUploadAgents(signal: AbortSignal) {
  const agents = { http: new http.Agent(), https: new https.Agent() }
  const sockets = new Set<Duplex>()
  const closing: Promise<void>[] = []
  let closed = false
  for (const agent of Object.values(agents)) {
    const connect = agent.createConnection.bind(agent)
    agent.createConnection = (...[options, callback]: Parameters<http.Agent['createConnection']>) => {
      if (closed || signal.aborted) {
        // Report through Agent's callback; destroying a socket before Node attaches
        // request listeners can emit an unhandled error during SDK retries.
        queueMicrotask(() => callback?.(new TransferError('aborted'), undefined!))
        return undefined
      }
      const socket = connect(options, callback)
      if (socket) {
        sockets.add(socket)
        closing.push(
          new Promise<void>(resolve =>
            socket.once('close', () => {
              sockets.delete(socket)
              resolve()
            }),
          ),
        )
      }
      return socket
    }
  }
  const abort = () => {
    for (const socket of sockets) socket.destroy(new TransferError('aborted'))
  }
  const detach = onUploadAbort(signal, abort)
  return {
    ...agents,
    async close() {
      closed = true
      detach()
      agents.http.destroy()
      agents.https.destroy()
      await Promise.all(closing)
    },
  }
}

export function onUploadAbort(signal: AbortSignal, abort: () => void): () => void {
  signal.throwIfAborted()
  signal.addEventListener('abort', abort, { once: true })
  return () => signal.removeEventListener('abort', abort)
}

export async function withUploadStream<T>(
  filePath: string,
  signal: AbortSignal,
  run: (stream: ReadStream) => Promise<T>,
): Promise<T> {
  signal.throwIfAborted()
  const source = createReadStream(filePath)
  // Attach immediately: providers may authenticate asynchronously before consuming the stream.
  const closed = finished(source, { cleanup: true }).catch(() => {})
  const detach = onUploadAbort(signal, () => source.destroy(new TransferError('aborted')))
  try {
    return await run(source)
  } finally {
    detach()
    source.destroy()
    await closed
  }
}
