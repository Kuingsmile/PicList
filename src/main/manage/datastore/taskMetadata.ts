import type { ManagementFailure } from '#/types/transferTasks'
import { checkpointSource, isRecord, retainTaskHistory } from '~/services/taskCheckpoint'

import { downloadRetryParams } from '../utils/downloadRetry'

export interface ManagementCheckpoint {
  uploadTaskQueue: IUploadTask[]
  downloadTaskQueue: IDownloadTask[]
}

type Task = IUploadTask | IDownloadTask
type MetadataInput = Partial<Record<keyof IUploadTask | keyof IDownloadTask, unknown>>

export const isTerminalManagementTask = (status: Task['status'] | undefined) =>
  status === 'uploaded' || status === 'downloaded' || status === 'failed' || status === 'canceled'

const commonStrings = ['provider', 'accountId', 'alias', 'finishTime'] as const
const uploadStrings = ['targetFileBucket', 'targetFileRegion'] as const
const downloadStrings = [
  'sourceFileName',
  'targetFilePath',
  'sourceId',
  'downloadRoot',
  'retryCustomUrl',
  'retrySourceUrl',
] as const
const timeFields = ['createdAt', 'completedAt', 'interruptedAt'] as const
const metadataKeys = new Set<string>([
  ...commonStrings,
  ...uploadStrings,
  ...downloadStrings,
  ...timeFields,
  'sourceFilePath',
  'downloadConflictPolicy',
  'status',
  'response',
  'retryable',
])
export const isManagementMetadataKey = (key: string) => metadataKeys.has(key)

const safeReasons: readonly ManagementFailure[] = [
  'interrupted',
  'file',
  'unsupported',
  'size',
  'memory',
  'provider',
  'aborted',
  'request',
  'timeout',
  'http',
  'response',
]

export const retainManagementHistory = <T extends Task>(tasks: T[]): T[] =>
  retainTaskHistory(
    tasks,
    task => isTerminalManagementTask(task.status),
    task => task.completedAt,
  )

function stringMetadata<K extends keyof MetadataInput>(task: MetadataInput, keys: readonly K[]) {
  const result: Partial<Record<K, string>> = {}
  for (const key of keys) {
    const value = task[key]
    if (typeof value === 'string') result[key] = checkpointSource(value) ?? ''
  }
  return result
}

// Project both live tasks and legacy JSON through the same checkpoint allowlist.
function commonMetadata(task: MetadataInput) {
  if (typeof task.id !== 'string' || !task.id) throw new Error('Invalid management task')
  const times: Partial<Record<(typeof timeFields)[number], number>> = {}
  for (const key of timeFields) {
    const value = task[key]
    if (typeof value === 'number' && Number.isFinite(value)) times[key] = value
  }
  const success = task.status === 'uploaded' || task.status === 'downloaded'
  const response = task.response
  const reason = isRecord(response) && safeReasons.find(value => value === response.reason)
  return {
    id: task.id,
    progress: success ? 100 : 0,
    ...stringMetadata(task, commonStrings),
    ...times,
    ...(isRecord(response) && {
      response: {
        success,
        ...(reason && { reason }),
        ...(typeof response.skipped === 'boolean' && { skipped: response.skipped }),
      },
    }),
    ...(task.retryable === true && { retryable: true }),
  }
}

function isSharedStatus(status: unknown) {
  return status === 'queuing' || status === 'paused' || status === 'canceled' || status === 'failed'
}

export function uploadTaskMetadata(task: MetadataInput): IUploadTask {
  const { status, sourceFilePath, sourceFileName, targetFilePath } = task
  if (
    (!isSharedStatus(status) && status !== 'uploaded' && status !== 'uploading') ||
    typeof sourceFilePath !== 'string' ||
    typeof sourceFileName !== 'string' ||
    typeof targetFilePath !== 'string'
  )
    throw new Error('Invalid management task')
  return {
    ...commonMetadata(task),
    ...stringMetadata(task, uploadStrings),
    status,
    sourceFilePath: checkpointSource(sourceFilePath) ?? '',
    sourceFileName: checkpointSource(sourceFileName) ?? '',
    targetFilePath: checkpointSource(targetFilePath) ?? '',
  }
}

export function downloadTaskMetadata(task: MetadataInput): IDownloadTask {
  const { status, downloadConflictPolicy } = task
  if (!isSharedStatus(status) && status !== 'downloaded' && status !== 'downloading')
    throw new Error('Invalid management task')
  return {
    ...commonMetadata(task),
    ...stringMetadata(task, downloadStrings),
    status,
    ...((downloadConflictPolicy === 'rename' ||
      downloadConflictPolicy === 'overwrite' ||
      downloadConflictPolicy === 'skip') && { downloadConflictPolicy }),
  }
}

export function decodeManagementCheckpoint(value: unknown, legacy: boolean): ManagementCheckpoint {
  // Older builds can overwrite a versioned checkpoint with an empty object when they quit.
  if (legacy && isRecord(value) && Object.keys(value).length === 0) {
    return { uploadTaskQueue: [], downloadTaskQueue: [] }
  }
  if (!isRecord(value) || !Array.isArray(value.uploadTaskQueue) || !Array.isArray(value.downloadTaskQueue)) {
    throw new Error('Invalid management checkpoint')
  }
  function restore<T extends Task>(tasks: unknown[], decode: (raw: MetadataInput) => T, onRestore?: (task: T) => void) {
    const ids = new Set<string>()
    return retainManagementHistory(
      tasks.map(raw => {
        if (!isRecord(raw)) throw new Error('Invalid management task')
        const task = decode(raw)
        if (ids.has(task.id)) throw new Error('Invalid management task')
        ids.add(task.id)
        if (!isTerminalManagementTask(task.status)) {
          task.status = 'failed'
          task.progress = 0
          task.response = { success: false, reason: 'interrupted' }
          task.retryable = true
          task.interruptedAt = Date.now()
          task.completedAt = task.interruptedAt
          task.finishTime = new Date(task.interruptedAt).toLocaleString()
        } else {
          // Give legacy history without numeric timestamps a bounded lifetime.
          task.completedAt ??= Date.now()
        }
        onRestore?.(task)
        return task
      }),
    )
  }
  return {
    uploadTaskQueue: restore(value.uploadTaskQueue, uploadTaskMetadata),
    downloadTaskQueue: restore(value.downloadTaskQueue, downloadTaskMetadata, task => {
      task.retryable = !!downloadRetryParams(task)
    }),
  }
}
