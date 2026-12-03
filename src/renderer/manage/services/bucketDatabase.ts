import { createEventHook } from '@vueuse/core'
import Dexie, { Table } from 'dexie'

import type { ListedFile } from '#/listing'

/*
 * create a database for bucket file cache
 *database name: bucketFileDb
 *structure:
 * - table: picBedName
 * - key: alias-bucketName-prefix
 * - value: from fullList
 * - primaryKey: key
 */

export interface IFileCache {
  key: string
  cachedAt?: number
  context?: string
  value: { fullList: ListedFile[] }
}

/**
 * new picbed will add a plist suffix to distinguish from picgo
 */
export class FileCacheDb extends Dexie {
  aliyun: Table<IFileCache, string>
  github: Table<IFileCache, string>
  imgur: Table<IFileCache, string>
  local: Table<IFileCache, string>
  tcyun: Table<IFileCache, string>
  qiniu: Table<IFileCache, string>
  smms: Table<IFileCache, string>
  s3plist: Table<IFileCache, string>
  sftp: Table<IFileCache, string>
  upyun: Table<IFileCache, string>
  webdavplist: Table<IFileCache, string>

  constructor() {
    super('bucketFileDb')
    const tableNames = [
      'aliyun',
      'github',
      'imgur',
      'local',
      'qiniu',
      's3plist',
      'sftp',
      'smms',
      'tcyun',
      'upyun',
      'webdavplist',
    ]

    const tableNamesMap = tableNames.reduce((acc, cur) => {
      acc[cur] = '&key, value'
      return acc
    }, {} as IStringKeyMap)
    this.version(5).stores(tableNamesMap)
    // Re-list these providers once because older cached URLs contain unescaped object keys.
    this.version(6).upgrade(tx =>
      Promise.all(['aliyun', 'github', 'qiniu', 's3plist', 'tcyun'].map(provider => tx.table(provider).clear())),
    )
    this.version(7).stores(Object.fromEntries(tableNames.map(name => [name, '&key'])))
    this.aliyun = this.table('aliyun')
    this.github = this.table('github')
    this.imgur = this.table('imgur')
    this.local = this.table('local')
    this.qiniu = this.table('qiniu')
    this.tcyun = this.table('tcyun')
    this.s3plist = this.table('s3plist')
    this.sftp = this.table('sftp')
    this.smms = this.table('smms')
    this.upyun = this.table('upyun')
    this.webdavplist = this.table('webdavplist')
  }

  async clearCache(): Promise<void> {
    // Keep the shared connection usable and clear all providers atomically.
    await this.transaction('rw', this.tables, () => Promise.all(this.tables.map(table => table.clear())))
  }
}

export const fileCacheDbInstance = new FileCacheDb()
export const bucketListingsChanged = createEventHook<{ provider: string; keys: Set<string> }>()

export interface BucketCacheScope {
  provider: string
  bucketKey: string
}

// Creating a nested object may also create a visible folder in any ancestor listing.
export async function invalidateBucketPaths(scope: BucketCacheScope, paths: string[]) {
  const keys = new Set<string>()
  for (const path of paths) {
    let prefix = path.slice(0, path.lastIndexOf('/') + 1)
    while (prefix && !keys.has(scope.bucketKey + prefix)) {
      keys.add(scope.bucketKey + prefix)
      prefix = prefix.slice(0, prefix.slice(0, -1).lastIndexOf('/') + 1)
    }
  }
  const deletion = fileCacheDbInstance.table(scope.provider).bulkDelete([...keys])
  // Cancel any stale in-flight listing before it can write back to this cache.
  void bucketListingsChanged.trigger({ provider: scope.provider, keys })
  try {
    await deletion
  } catch {
    console.warn('Failed to invalidate the bucket file cache')
  }
}
