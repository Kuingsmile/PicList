import { randomUUID } from 'node:crypto'
import { finished, pipeline } from 'node:stream/promises'
import { setTimeout as delay } from 'node:timers/promises'

import got, { type OptionsOfTextResponseBody } from 'got'

import type { DownloadBatch, DownloadErrorResponse, DownloadFile } from '#/types/transferTasks'

import UpDownTaskQueue from '../datastore/upDownTaskQueue'
import { transferAccountId, transferScheduler } from '../transferScheduler'
import {
  createDownloadDestination,
  type DownloadDestination,
  DownloadPathError,
  downloadToFile,
  type DownloadTransfer,
  resolveDownloadPath,
} from './downloadFile'
import { rememberDownload, retryDownloadId } from './downloadRetry'
import type { ManageLogger } from './logger'

// Download errors can contain signed URLs, credentials or response bodies. Keep
// task responses and logs limited to a safe reason and an optional system code.
const downloadError = (error: unknown): DownloadErrorResponse => ({
  name: 'DownloadError',
  method: 'downloadBucketFile',
  message: error instanceof DownloadPathError ? error.message : 'Download failed',
  ...((error as NodeJS.ErrnoException)?.code && /^[A-Z0-9_]+$/.test((error as NodeJS.ErrnoException).code!)
    ? { code: (error as NodeJS.ErrnoException).code }
    : {}),
})

interface DownloadContext {
  signal: AbortSignal
  createWriteStream: Parameters<DownloadTransfer>[1]
  progress: (percent: number) => void
}

const activeDownloads = new Map<string, Promise<boolean>>()

export interface ManagedDownloadBatch<F extends DownloadFile = DownloadFile> extends DownloadBatch {
  fileArray: F[]
  accountId: string
  provider: string
  signal?: AbortSignal
  [retryDownloadId]?: string
}

export async function scheduleDownloadBatch<F extends DownloadFile>(
  config: ManagedDownloadBatch<F>,
  logger: ManageLogger,
  download: (item: F, context: DownloadContext) => Promise<void>,
  relativeName: (item: F) => string = item => item.fileName,
): Promise<boolean> {
  const store = UpDownTaskQueue.getInstance()
  const accountId = transferAccountId(config.provider, config.accountId)
  const jobs: (boolean | Promise<boolean>)[] = []
  const tasks: IDownloadTask[] = []
  const queued = new Map<string, { id: string; item: F; destination: DownloadDestination }>()
  for (const item of config.fileArray) {
    const id = config[retryDownloadId] ?? randomUUID()
    const sourceId = JSON.stringify([
      accountId,
      item.bucketName,
      item.region,
      config.provider === 'github' ? item.customUrl : undefined,
      item.key,
    ])
    let destination: DownloadDestination
    const task: IDownloadTask = {
      id,
      sourceId,
      accountId: config.accountId,
      provider: config.provider,
      progress: 0,
      status: 'queuing',
      sourceFileName: item.fileName,
    }
    try {
      const fileName = relativeName(item)
      destination = createDownloadDestination(config.downloadPath, fileName, config.downloadConflictPolicy ?? 'rename')
      task.targetFilePath = resolveDownloadPath(destination.root, fileName)
      task.sourceFileName = fileName
    } catch (error) {
      const response = downloadError(error)
      tasks.push({ ...task, status: 'failed', finishTime: new Date().toLocaleString(), response })
      logger.error(response)
      jobs.push(false)
      continue
    }
    const identity = JSON.stringify([sourceId, task.targetFilePath])
    const existing = activeDownloads.get(identity)
    if (existing) {
      jobs.push(existing)
      continue
    }
    if (queued.has(identity)) continue
    rememberDownload(task, config, item)
    tasks.push(task)
    queued.set(identity, { id, item, destination })
  }
  store.downloads.addMany(tasks)
  for (const [identity, { id, item, destination }] of queued) {
    let result: Awaited<ReturnType<typeof downloadToFile>> | undefined
    let failure: ReturnType<typeof downloadError> | undefined
    const completion = transferScheduler
      .schedule({
        kind: 'download',
        id,
        accountId,
        accountConcurrency: config.maxDownloadFileCount,
        signal: config.signal,
        resources: () => ({ slots: 1, memoryBytes: 1024 * 1024 }),
        onStart: () => store.updateDownloadTask({ id, status: 'downloading' }),
        onCancel: () => store.updateDownloadTask({ id, cancelRequested: true }),
        run: async ({ signal, beginCommit }) => {
          try {
            result = await downloadToFile(
              destination,
              (_partPath, createWriteStream) =>
                download(item, {
                  signal,
                  createWriteStream,
                  progress: percent => {
                    if (Number.isFinite(percent) && !signal.aborted)
                      store.updateDownloadTask({ id, progress: Math.max(0, Math.min(99, Math.floor(percent))) })
                  },
                }),
              beginCommit,
            )
          } catch (error) {
            failure = downloadError(error)
            throw error
          }
        },
        onFinish: outcome => {
          store.updateDownloadTask({
            id,
            status: outcome.status,
            progress: outcome.success ? 100 : 0,
            ...(result && { targetFilePath: result.filePath }),
            response: result ? { skipped: result.skipped } : (outcome.status === 'failed' && failure) || outcome,
            finishTime: new Date().toLocaleString(),
          })
          if (outcome.status === 'failed' && failure) logger.error(failure)
        },
      })
      .then(outcome => outcome.success)
      .finally(() => activeDownloads.delete(identity))
    activeDownloads.set(identity, completion)
    jobs.push(completion)
  }
  return (await Promise.all(jobs)).every(Boolean)
}

interface HttpDownload {
  url: string
  headers?: OptionsOfTextResponseBody['headers']
  agent?: OptionsOfTextResponseBody['agent']
  onError?: (error: unknown) => void
}

const retryableStatus = new Set([408, 429, 500, 502, 503, 504])
const retryableNetwork = new Set([
  'ETIMEDOUT',
  'ECONNRESET',
  'EAI_AGAIN',
  'EPIPE',
  'ERR_STREAM_PREMATURE_CLOSE',
  'ERR_HTTP_CONTENT_LENGTH_MISMATCH',
])

export function scheduleHttpDownloads<F extends DownloadFile>(
  config: ManagedDownloadBatch<F>,
  logger: ManageLogger,
  prepare: (item: F, signal: AbortSignal) => HttpDownload | Promise<HttpDownload>,
) {
  return scheduleDownloadBatch(config, logger, async (item, { signal, createWriteStream, progress }) => {
    for (let attempt = 0; ; attempt++) {
      signal.throwIfAborted()
      let request: HttpDownload | undefined
      try {
        request = await prepare(item, signal)
        signal.throwIfAborted()
        const output = createWriteStream()
        try {
          const input = got.stream(request.url, {
            signal,
            headers: request.headers,
            agent: request.agent,
            timeout: { lookup: 30000, connect: 30000, socket: 60000 },
            retry: { limit: 0 },
          })
          input.on('downloadProgress', value => progress(value.percent * 100))
          await pipeline(input, output, { signal })
          return
        } finally {
          output.destroy()
          await finished(output, { cleanup: true }).catch(() => {})
        }
      } catch (error: any) {
        signal.throwIfAborted()
        request?.onError?.(error)
        const status = error?.response?.statusCode ?? error?.response?.status
        const retryable = status >= 400 ? retryableStatus.has(status) : retryableNetwork.has(error?.code)
        if (attempt >= 2 || !retryable) throw error
        const retryAfter = error.response?.headers?.['retry-after']
        const minimumDelay = 250 * 2 ** attempt
        const serverDelay = /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now()
        // Leave long rate limits to a later download instead of retrying before the server permits it.
        if (serverDelay > 60000) throw error
        await delay(Math.max(minimumDelay, serverDelay || 0), undefined, { signal })
      }
    }
  })
}
