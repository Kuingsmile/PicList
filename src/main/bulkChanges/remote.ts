import { constants } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'

import { CopyObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'

import { getProviderCapabilities } from '#/providerCapabilities'
import type SSHClient from '~/utils/sshClient'

import type { BulkCandidate, BulkContext } from '../../shared/bulkChanges'
import type { BulkAdapter, BulkObject } from './session'

export function remoteKey(provider: string, key: string, windows = process.platform === 'win32'): string {
  if (provider === 'local' && windows) {
    return path.win32.normalize(key.replace(/^\/+([a-zA-Z]:)/, '$1')).toLowerCase()
  }
  if (getProviderCapabilities(provider).filesystemKeys) return path.posix.resolve('/', key)
  // Object keys are opaque: do not lowercase, decode percent escapes, or collapse slashes.
  return key
}

export function validRemoteTarget(item: BulkCandidate, windows = process.platform === 'win32'): boolean {
  const { target, context } = item
  if (!target || target.endsWith('/') || /[\u0000-\u001f\u007f]/u.test(target)) return false
  if (context.provider === 'aliyun' && (/^[\\/]/.test(target) || Buffer.byteLength(target) > 1023)) return false
  if (context.provider === 's3plist' && Buffer.byteLength(target) > 1024) return false
  if (context.provider === 'tcyun' && Buffer.byteLength(target) > 850) return false
  if (context.provider === 'qiniu' && Buffer.byteLength(target) > 750) return false
  if (getProviderCapabilities(context.provider).filesystemKeys) {
    const isWindows = context.provider === 'local' && windows
    const parts = target.split(isWindows ? /[\\/]/ : /\//)
    if (parts.some(part => part === '.' || part === '..' || (isWindows ? part.length : Buffer.byteLength(part)) > 255))
      return false
    if (isWindows) {
      if (target.endsWith('\\')) return false
      return parts.every(
        (part, index) =>
          !part ||
          (/^[a-zA-Z]:$/.test(part) && (index === 0 || (index === 1 && parts[0] === ''))) ||
          (!/[<>:"|?*]/.test(part) &&
            !/[. ]$/.test(part) &&
            !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)),
      )
    }
  }
  return true
}

function status(error: any): number | undefined {
  return error?.$metadata?.httpStatusCode ?? error?.statusCode ?? error?.status ?? error?.response?.status
}

async function existing(read: () => Promise<BulkObject>, provider: string): Promise<BulkObject | undefined> {
  try {
    return await read()
  } catch (error: any) {
    if (
      (provider === 'local' && error?.code === 'ENOENT') ||
      (provider === 'sftp' && error?.code === 2) ||
      (provider === 'qiniu' && status(error) === 612) ||
      (!['local', 'sftp', 'qiniu'].includes(provider) && status(error) === 404)
    )
      return undefined
    throw error
  }
}

function checked(response: any): void {
  const code =
    response?.$metadata?.httpStatusCode ?? response?.statusCode ?? response?.res?.status ?? response?.res?.statusCode
  if (typeof code !== 'number' || code < 200 || code >= 300) throw new Error('Provider did not confirm the operation')
}

const version = (...parts: unknown[]) => JSON.stringify(parts)
const encodeKey = (key: string) => key.split('/').map(encodeURIComponent).join('/')

/** The client is constructed once from the account configuration at preview time. */
export async function createRemoteAdapter(
  context: BulkContext,
  client: any,
  signal?: AbortSignal,
): Promise<BulkAdapter> {
  const { provider, bucketName, region } = context
  let read: (key: string) => Promise<BulkObject | undefined>
  let write: BulkAdapter['write']
  let removeSource: BulkAdapter['removeSource']
  if (provider === 's3plist') {
    await client.getDogeCloudToken()
    const sdk = client.createS3Client({ ...client.baseOptions, region: region || client.baseOptions.region })
    read = key =>
      existing(async () => {
        const result = await sdk.send(new HeadObjectCommand({ Bucket: bucketName, Key: key }))
        checked(result)
        return { version: version(result.VersionId, result.ETag, result.ContentLength, result.LastModified) }
      }, provider)
    write = async (item, overwrite) => {
      checked(
        await sdk.send(
          new CopyObjectCommand({
            Bucket: bucketName,
            Key: item.target,
            CopySource: `${encodeURIComponent(bucketName)}/${encodeKey(item.source)}`,
            // Fail closed on S3-compatible endpoints that reject conditional copies.
            ...(!overwrite ? { IfNoneMatch: '*' } : {}),
          }),
        ),
      )
    }
    removeSource = async item => {
      checked(await sdk.send(new DeleteObjectCommand({ Bucket: bucketName, Key: item.source })))
    }
  } else if (provider === 'aliyun') {
    const sdk = client.getNewCtx(region, bucketName)
    read = key =>
      existing(async () => {
        const result = await sdk.head(key)
        checked(result)
        const headers = result.res.headers
        return {
          version: version(
            headers.etag,
            headers['content-length'],
            headers['last-modified'],
            headers['x-oss-version-id'],
          ),
        }
      }, provider)
    write = async (item, overwrite) => {
      checked(await sdk.copy(item.target, item.source, { headers: { 'x-oss-forbid-overwrite': String(!overwrite) } }))
    }
    removeSource = async item => {
      checked(await sdk.delete(item.source))
    }
  } else if (provider === 'tcyun') {
    const base = { Bucket: bucketName, Region: region }
    read = key =>
      existing(async () => {
        const result = await client.ctx.headObject({ ...base, Key: key })
        checked(result)
        return {
          version: version(
            result.ETag,
            result.headers['content-length'],
            result.headers['last-modified'],
            result.headers['x-cos-version-id'],
          ),
        }
      }, provider)
    write = async (item, overwrite) => {
      checked(
        await client.ctx.putObjectCopy({
          ...base,
          Key: item.target,
          CopySource: `${bucketName}.cos.${region}.myqcloud.com/${encodeKey(item.source)}`,
          Headers: { 'x-cos-forbid-overwrite': String(!overwrite) },
        }),
      )
    }
    removeSource = async item => {
      checked(await client.ctx.deleteObject({ ...base, Key: item.source }))
    }
  } else if (provider === 'qiniu') {
    const sdk = client.bucketManager
    const request = (operation: (callback: (error: any, body: any, info: any) => void) => void) =>
      new Promise<any>((resolve, reject) => {
        operation((error, body, info) => {
          if (error || info?.statusCode !== 200) reject({ statusCode: info?.statusCode ?? error?.statusCode })
          else resolve(body)
        })
      })
    read = key =>
      existing(async () => {
        const result = await request(callback => sdk.stat(bucketName, key, callback))
        return { version: version(result.hash, result.fsize, result.putTime) }
      }, provider)
    write = async (item, overwrite) => {
      await request(callback =>
        sdk.move(bucketName, item.source, bucketName, item.target, { force: overwrite }, callback),
      )
    }
  } else if (provider === 'webdavplist') {
    read = key =>
      existing(async () => {
        const result = await client.ctx.stat(client.scopedPath(key))
        return {
          version: version(result.etag, result.size, result.lastmod),
          identity: result.filename ? JSON.stringify([context, result.filename]) : undefined,
          isDirectory: result.type !== 'file',
        }
      }, provider)
    write = async (item, overwrite) => {
      await client.ctx.moveFile(client.scopedPath(item.source), client.scopedPath(item.target), { overwrite })
    }
  } else if (provider === 'upyun') {
    read = key =>
      existing(async () => {
        const headers = await client.headFile(key)
        if (!headers['x-upyun-file-type']) throw new Error('Invalid metadata response')
        return {
          version: version(headers['content-md5'], headers['x-upyun-file-size'], headers['x-upyun-file-date']),
          isDirectory: headers['x-upyun-file-type'] !== 'file',
        }
      }, provider)
    write = async (item, overwrite) => {
      // Upyun's move API has no documented destination precondition.
      if (!overwrite) throw new Error('Upyun bulk rename requires permission to overwrite')
      if (!(await client.renameBucketFile({ oldKey: item.source, newKey: item.target }))) {
        throw new Error('Provider did not confirm the move')
      }
    }
  } else if (provider === 'local') {
    read = key =>
      existing(async () => {
        const result = await fs.lstat(await client.scopedPath(key))
        return {
          version: version(result.dev, result.ino, result.size, result.mtimeMs),
          identity: version(result.dev, result.ino),
          isDirectory: !result.isFile(),
        }
      }, provider)
    write = async (item, overwrite) => {
      await fs.copyFile(
        await client.scopedPath(item.source),
        await client.scopedPath(item.target),
        overwrite ? 0 : constants.COPYFILE_EXCL,
      )
    }
    removeSource = async item => {
      await fs.unlink(await client.scopedPath(item.source))
    }
  } else if (provider === 'sftp') {
    const withConnection = <T>(action: (ssh: SSHClient) => Promise<T>): Promise<T> => client.withMetadataClient(action)
    read = key =>
      existing(
        () =>
          withConnection(async ssh => {
            const result = await ssh.lstat(await ssh.scopedPath(client.baseDir, key))
            return { version: version(result.size, result.mtime, result.mode), isDirectory: !result.isFile() }
          }),
        provider,
      )
    write = async (item, overwrite) => {
      await withConnection(async ssh =>
        ssh.renameFile(
          await ssh.scopedPath(client.baseDir, item.source),
          await ssh.scopedPath(client.baseDir, item.target),
          overwrite,
        ),
      )
    }
  } else {
    throw new Error('Unsupported rename provider')
  }
  return {
    kind: 'remote-rename',
    requiresOverwrite: provider === 'upyun',
    identity: (item, key) => JSON.stringify([item.context, remoteKey(provider, key)]),
    validate: validRemoteTarget,
    source: item => {
      signal?.throwIfAborted()
      return read(item.source)
    },
    target: item => {
      signal?.throwIfAborted()
      return read(item.target)
    },
    write: (item, overwrite) => {
      signal?.throwIfAborted()
      return write(item, overwrite)
    },
    removeSource:
      removeSource &&
      (item => {
        signal?.throwIfAborted()
        return removeSource(item)
      }),
  }
}
