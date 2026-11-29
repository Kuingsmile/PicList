import path from 'node:path'

import { getProviderCapabilities } from '#/providerCapabilities'
import { checkpointSource } from '~/services/taskCheckpoint'

import { resolveDownloadPath } from './downloadFile'

export const retryDownloadId = Symbol('retryDownloadId')

// Signed or credential-bearing URLs stay in memory for the lifetime of their task.
const runtimeUrls = new WeakMap<IDownloadTask, { customUrl?: string; sourceUrl?: string }>()

export function rememberDownload(task: IDownloadTask, config: IStringKeyMap, item: IStringKeyMap) {
  const customUrl = getProviderCapabilities(config.provider).retryUrl === 'custom' ? item.customUrl : undefined
  let sourceUrl: string | undefined
  if (config.provider === 'smms') sourceUrl = item.downloadUrl
  else if (config.provider === 'imgur' || (config.provider === 'github' && !item.githubPrivate))
    sourceUrl = item.githubUrl
  runtimeUrls.set(task, { customUrl, sourceUrl })
  task.retryCustomUrl = customUrl && checkpointSource(customUrl)
  task.retrySourceUrl = sourceUrl && checkpointSource(sourceUrl)
  task.downloadRoot = config.downloadPath
  task.downloadConflictPolicy = config.downloadConflictPolicy ?? 'rename'
  task.retryable = !!downloadRetryParams(task)
}

export function downloadRetryParams(task: IDownloadTask) {
  if (!task.accountId || !task.provider || !task.sourceId || !task.sourceFileName || !task.targetFilePath) return
  try {
    const [, bucketName, region, branch, key] = JSON.parse(task.sourceId)
    if (typeof key !== 'string' || !key) return
    // Legacy tasks stored the resolved filename and its relative path, but no explicit root.
    let root = task.downloadRoot
    if (!root) {
      root = path.resolve(task.targetFilePath, ...task.sourceFileName.split(/[\\/]/).map(() => '..'))
    }
    if (resolveDownloadPath(root, task.sourceFileName) !== task.targetFilePath) return
    const urls = runtimeUrls.get(task)
    const customUrl = urls?.customUrl ?? task.retryCustomUrl ?? branch
    const sourceUrl = urls?.sourceUrl ?? task.retrySourceUrl
    const { retryUrl } = getProviderCapabilities(task.provider)
    if (retryUrl === 'custom' && !customUrl) return
    if (retryUrl === 'source' && !sourceUrl) return
    return {
      downloadPath: root,
      downloadConflictPolicy: task.downloadConflictPolicy ?? 'rename',
      keepDirStructure: false,
      fileArray: [
        {
          bucketName,
          region,
          key,
          fileName: task.sourceFileName,
          customUrl,
          // Private and restored legacy GitHub tasks need a fresh URL on the original branch.
          githubPrivate: task.provider === 'github' && !sourceUrl,
          githubUrl: sourceUrl,
          downloadUrl: sourceUrl,
        },
      ],
    }
  } catch {
    return undefined
  }
}
