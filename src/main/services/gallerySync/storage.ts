import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { StringDecoder } from 'node:string_decoder'
import { createGunzip, createGzip, gunzipSync, gzipSync } from 'node:zlib'

import fs from 'fs-extra'
import writeFile from 'write-file-atomic'

import { type GalleryDocument, GallerySyncError, recoverLocalDocument, validateDocument } from './model'

export const DATABASES = ['piclist.db'] as const
export const stateDir = (root: string) => path.join(root, 'gallery-sync')
export const snapshotDir = (root: string, id: string) => {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new GallerySyncError('Invalid gallery snapshot.')
  return path.join(stateDir(root), 'snapshots', id)
}
export const encode = (data: unknown) => gzipSync(Buffer.from(JSON.stringify(data)))

const MAX_DOCUMENT_BYTES = 128 * 1024 * 1024
const V2_PREFIX = '{"version":2,"primary":'
const V2_OVERHEAD = Buffer.byteLength(V2_PREFIX) + 1
const compressedPrefix = gzipSync(V2_PREFIX)
const compressedSuffix = gzipSync('}')

function sizeLimitError(limit: number) {
  const mib = 1024 * 1024
  const size = limit % mib === 0 ? `${limit / mib} MiB` : `${limit} bytes`
  return new GallerySyncError(
    `The gallery exceeds the uncompressed sync limit of ${size}. Reduce its size and preview again.`,
  )
}

const invalidGzip = () => new GallerySyncError('Invalid compressed gallery database. No changes were applied.')

// Startup recovery runs before the gallery store opens and must finish synchronously.
export function decode(data: Buffer): any {
  try {
    return JSON.parse(gunzipSync(data, { maxOutputLength: MAX_DOCUMENT_BYTES }).toString('utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ERR_BUFFER_TOO_LARGE') throw sizeLimitError(MAX_DOCUMENT_BYTES)
    throw invalidGzip()
  }
}

async function readJson(content: Buffer, limit: number, overhead = 0) {
  const stream = createGunzip()
  stream.end(content)
  const decoder = new StringDecoder('utf8')
  let bytes = 0
  let json = ''
  try {
    for await (const chunk of stream) {
      bytes += chunk.length
      if (bytes > limit + overhead) throw sizeLimitError(limit)
      json += decoder.write(chunk)
    }
    return { data: JSON.parse(json + decoder.end()), bytes }
  } catch (error) {
    if (error instanceof GallerySyncError) throw error
    throw invalidGzip()
  }
}

export async function readDocument(content: Buffer, limit = MAX_DOCUMENT_BYTES) {
  return validateDocument((await readJson(content, limit)).data)
}

export async function decodeBundle(content: Buffer, limit = MAX_DOCUMENT_BYTES) {
  const { data, bytes } = await readJson(content, limit, V2_OVERHEAD)
  if (data?.version !== 1 && data?.version !== 2) throw new GallerySyncError('Unsupported gallery sync format.')
  // V1 limited the whole envelope. V2 reserves exactly its fixed framing in addition to the document budget.
  if (data.version === 1 && bytes > limit) throw sizeLimitError(limit)
  return { version: data.version as 1 | 2, document: validateDocument(data.primary) }
}

export async function stageBundle(file: string, document: GalleryDocument, limit = MAX_DOCUMENT_BYTES) {
  const json = JSON.stringify(document)
  if (Buffer.byteLength(json) > limit) throw sizeLimitError(limit)
  await pipeline([json], createGzip(), fs.createWriteStream(file))
  const database = await fs.readFile(file)
  // Concatenated gzip members expand to one JSON envelope. Reuse the exact staged database bytes.
  const publication = Buffer.concat([compressedPrefix, database, compressedSuffix])
  await decodeBundle(publication, limit)
  return { database, publication }
}
export async function readOptional(file: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(file)
  } catch (error: any) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

export function recoverLocalGallery(root: string): boolean {
  if (fs.existsSync(path.join(stateDir(root), 'pending.json')))
    throw new GallerySyncError('Gallery recovery is required before editing. Retry gallery sync.')
  const file = path.join(root, DATABASES[0])
  const original = fs.readFileSync(file)
  const data = decode(original)
  try {
    validateDocument(data)
    return false
  } catch (error) {
    if (!(error instanceof GallerySyncError)) throw error
  }
  const recovered = recoverLocalDocument(data)
  const replacement = encode({ ...data, __sync: recovered.__sync })
  // Retain the exact original, including fields unknown to the sync model.
  fs.writeFileSync(`${file}.sync-recovery-${randomUUID()}.bak`, original, { flag: 'wx', mode: 0o600 })
  if (!fs.readFileSync(file).equals(original))
    throw new GallerySyncError('Gallery changed during recovery. Retry before editing.')
  writeFile.sync(file, replacement)
  return true
}

export interface Journal {
  id: string
  ownerPid: number
  startingWatermark: number
  watermark: number
  existed: boolean[]
  status: 'prepared' | 'committing' | 'committed' | 'rolled-back'
}
export function readJournal(root: string, id: string): Journal {
  const data = fs.readJsonSync(path.join(snapshotDir(root, id), 'journal.json'))
  if (
    data.id !== id ||
    !Number.isSafeInteger(data.ownerPid) ||
    data.ownerPid <= 0 ||
    !Number.isFinite(data.startingWatermark) ||
    !Number.isFinite(data.watermark) ||
    !Array.isArray(data.existed) ||
    // Older journals recorded two files. The primary is always the first entry.
    ![DATABASES.length, 2].includes(data.existed.length) ||
    data.existed.some((x: unknown) => typeof x !== 'boolean') ||
    !['prepared', 'committing', 'committed', 'rolled-back'].includes(data.status)
  )
    throw new GallerySyncError('Invalid gallery recovery journal.')
  return data
}
export const saveJournal = (root: string, journal: Journal) =>
  writeFile(path.join(snapshotDir(root, journal.id), 'journal.json'), JSON.stringify(journal))

export async function claimPendingJournal(root: string, id: string) {
  const snapshot = snapshotDir(root, id)
  const pending = path.join(stateDir(root), 'pending.json')
  try {
    await fs.link(path.join(snapshot, 'journal.json'), pending)
    return
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException
    // Windows maps ERROR_INVALID_FUNCTION to EISDIR on volumes without hard links.
    if (!code || !['EISDIR', 'ENOTSUP', 'EOPNOTSUPP', 'ENOSYS', 'EPERM', 'EINVAL'].includes(code)) throw error
  }
  // FAT volumes cannot hard-link. Publish a populated directory atomically so a crash
  // cannot expose a partial pointer. Rename cannot replace a file or another nonempty claim.
  const claim = path.join(snapshot, 'claim')
  await fs.mkdir(claim)
  await fs.writeFile(path.join(claim, 'owner.json'), JSON.stringify({ id }), { flag: 'wx', flush: true })
  await fs.rename(claim, pending)
}

export function readPendingJournal(root: string): Journal | undefined {
  const pending = path.join(stateDir(root), 'pending.json')
  if (!fs.existsSync(pending)) return
  const pointer = fs.lstatSync(pending).isDirectory() ? path.join(pending, 'owner.json') : pending
  return readJournal(root, fs.readJsonSync(pointer).id)
}

export function releasePendingJournal(root: string, id: string) {
  const pending = path.join(stateDir(root), 'pending.json')
  if (fs.lstatSync(pending).isDirectory()) {
    // Move the complete claim back into its snapshot in one step, including during recovery.
    fs.renameSync(pending, path.join(snapshotDir(root, id), 'claim'))
  } else {
    fs.unlinkSync(pending)
  }
}

// Synchronous startup recovery must finish before any store reads the gallery.
export function recoverGallerySync(root: string, saveWatermark: (value: number) => void): void {
  try {
    const journal = readPendingJournal(root)
    if (!journal) return
    const { id } = journal
    if (journal.ownerPid !== process.pid) {
      let ownerRunning = true
      try {
        process.kill(journal.ownerPid, 0)
      } catch (error: any) {
        ownerRunning = error.code !== 'ESRCH'
      }
      if (ownerRunning) throw new GallerySyncError('Another process owns this gallery sync.')
    }
    if (journal.status === 'committing') {
      // Validate the preimage before restoring the primary database.
      const originals = DATABASES.map((file, i) =>
        journal.existed[i] ? fs.readFileSync(path.join(snapshotDir(root, id), 'local', file)) : null,
      )
      originals.forEach(buffer => {
        if (buffer) validateDocument(decode(buffer))
      })
      DATABASES.forEach((file, i) => {
        const target = path.join(root, file)
        if (originals[i]) writeFile.sync(target, originals[i]!)
        else if (fs.existsSync(target)) fs.unlinkSync(target)
      })
      saveWatermark(journal.startingWatermark)
    }
    if (journal.status !== 'committed' && journal.status !== 'rolled-back') {
      journal.status = 'rolled-back'
      writeFile.sync(path.join(snapshotDir(root, id), 'journal.json'), JSON.stringify(journal))
    }
    releasePendingJournal(root, id)
  } catch {
    throw new GallerySyncError(
      'Gallery recovery is incomplete. The rollback snapshot has been retained; retry before editing or syncing.',
    )
  }
}
