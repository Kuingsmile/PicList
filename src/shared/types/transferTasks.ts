import type { ListedBucket } from '../listing'

interface TransferFile {
  alias?: string
  bucketName: string
  region: ListedBucket['Location']
  key: string
  fileName: string
}

export interface UploadFile extends TransferFile {
  filePath: string
  fileSize: number
  githubBranch?: string
  aclForUpload?: string
}

export interface DownloadFile extends TransferFile {
  customUrl?: string
  downloadUrl?: string
  githubUrl?: string
  githubPrivate?: boolean
}

export interface DownloadBatch {
  fileArray: DownloadFile[]
  downloadPath: string
  baseDir?: string
  keepDirStructure: boolean
  downloadConflictPolicy?: 'overwrite' | 'rename' | 'skip'
  maxDownloadFileCount?: number
}

export type TransferListKind = 'upload' | 'download'

interface SuccessStatus {
  upload: 'uploaded'
  download: 'downloaded'
}

export type TransferFailure = 'file' | 'unsupported' | 'size' | 'memory' | 'provider' | 'aborted'
export type TransferOutcome<K extends TransferListKind = TransferListKind> =
  | { success: true; status: SuccessStatus[K] }
  | { success: false; status: 'failed' | 'canceled'; reason: TransferFailure }

export type UploadFailureReason = 'request' | 'timeout' | 'http' | 'response' | 'provider' | 'aborted'
export type UploadResult =
  | { success: true; status: 'uploaded'; statusCode: number }
  | { success: false; status: 'failed' | 'canceled'; reason: UploadFailureReason; statusCode?: number }

export type ManagementFailure = TransferFailure | UploadFailureReason | 'interrupted'

interface CheckpointResponse {
  status?: never
  success: boolean
  reason?: ManagementFailure
  skipped?: boolean
}

export interface DownloadErrorResponse {
  name: 'DownloadError'
  method: 'downloadBucketFile'
  message: string
  code?: string
}

interface ManagementTask {
  id: string
  progress: number
  accountId?: string
  provider?: string
  alias?: string
  createdAt?: number
  completedAt?: number
  interruptedAt?: number
  finishTime?: string
  cancelRequested?: boolean
  retryable?: boolean
}

export interface ManagementUploadTask extends ManagementTask {
  status: 'queuing' | 'paused' | 'uploading' | TransferOutcome<'upload'>['status']
  sourceFilePath: string
  sourceFileName: string
  targetFilePath: string
  targetFileBucket?: string
  targetFileRegion?: ListedBucket['Location']
  response?: TransferOutcome<'upload'> | UploadResult | CheckpointResponse
}

export interface ManagementDownloadTask extends ManagementTask {
  status: 'queuing' | 'paused' | 'downloading' | TransferOutcome<'download'>['status']
  sourceId?: string
  sourceFileName?: string
  targetFilePath?: string
  downloadRoot?: string
  downloadConflictPolicy?: DownloadBatch['downloadConflictPolicy']
  retryCustomUrl?: string
  retrySourceUrl?: string
  response?: TransferOutcome<'download'> | DownloadErrorResponse | { skipped: boolean } | CheckpointResponse
}

export interface TransferTaskByKind {
  upload: ManagementUploadTask
  download: ManagementDownloadTask
}

export interface TransferTaskSnapshot<T> {
  revision: number
  tasks: T[]
}

export interface TransferTaskDiff<T> {
  fromRevision: number
  revision: number
  upserted: T[]
  removed: string[]
}
