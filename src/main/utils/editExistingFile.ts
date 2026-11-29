import { execFile } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { type BigIntStats, constants } from 'node:fs'
import * as fs from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'

import { scopedLocalPath } from './scopedPath'

export const isEditDirectory = (name: string) =>
  /^\.piclist-edit-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(name)

// libuv's Windows-only UV_FS_O_EXLOCK opens a handle with no sharing (including delete sharing).
const exclusive = 0x10000000
const exec = promisify(execFile)
async function protectDirectory(dir: string) {
  const system = path.join(process.env.SystemRoot!, 'System32')
  const { stdout } = await exec(path.join(system, 'whoami.exe'), ['/user', '/fo', 'csv', '/nh'], { windowsHide: true })
  const sid = stdout.match(/"(S-1-[\d-]+)"\s*$/)?.[1]
  if (!sid) throw new Error('Cannot identify the owner of the edit journal')
  await exec(path.join(system, 'icacls.exe'), [dir, '/inheritance:r', '/grant:r', '*' + sid + ':(OI)(CI)F'], {
    windowsHide: true,
  })
}

async function exists(file: string) {
  try {
    return await fs.lstat(file, { bigint: true })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
}

async function snapshot(file: string, data: Buffer | string) {
  const fd = await fs.open(file, 'wx')
  try {
    await fd.writeFile(data)
    await fd.sync()
  } finally {
    await fd.close()
  }
}

async function writeBytes(fd: fs.FileHandle, bytes: Buffer) {
  for (let pos = 0; pos < bytes.length;) {
    const { bytesWritten } = await fd.write(bytes, pos, Math.min(65536, bytes.length - pos), pos)
    if (!bytesWritten) throw new Error('File write made no progress')
    pos += bytesWritten
  }
  await fd.truncate(bytes.length)
  await fd.sync()
}

interface WindowsEdit {
  name: string
  before: Buffer
  after: Buffer
  revision: string
}
interface Journal {
  signature: string
  name: string
  inode: string
  links: number
  atime: number
  mtime: number
  original: string
  edited: string
}

const signature = 'PicList edit 1'
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
const revisionOf = (s: BigIntStats) => [s.dev, s.ino, s.mtimeNs, s.ctimeNs].join(':')

export async function getLocalRevision(file: string) {
  if (process.platform !== 'win32') return
  const stats = await fs.lstat(file, { bigint: true })
  return stats.isFile() ? revisionOf(stats) : undefined
}

async function discard(dir: string) {
  for (const name of ['file', 'probe', 'writing', 'original', 'edited', 'journal']) {
    await fs.unlink(path.join(dir, name)).catch(error => {
      if (error.code !== 'ENOENT') throw error
    })
  }
}

async function saveWindows(dir: string, edit: WindowsEdit) {
  const entry = (name: string) => path.join(dir, name)
  const target = path.join(path.dirname(dir), edit.name)
  const initial = await fs.lstat(target, { bigint: true })
  if (!initial.isFile() || initial.size !== BigInt(edit.before.length) || revisionOf(initial) !== edit.revision)
    return false
  const journal: Journal = {
    signature,
    name: edit.name,
    inode: String(initial.ino),
    links: Number(initial.nlink),
    atime: Number(initial.atimeNs) / 1e9,
    mtime: Number(initial.mtimeNs) / 1e9,
    original: hash(edit.before),
    edited: hash(edit.after),
  }
  await snapshot(entry('original'), edit.before)
  await snapshot(entry('edited'), edit.after)
  await snapshot(entry('journal'), JSON.stringify(journal))
  await fs.link(entry('journal'), entry('probe'))
  await fs.unlink(entry('probe'))
  await fs.rename(target, entry('file'))
  // Opening the captured inode exclusively also excludes pre-existing writers through other hard links.
  const fd = await fs.open(entry('file'), constants.O_RDWR | exclusive)
  try {
    const current = await fd.stat({ bigint: true })
    if (
      !current.isFile() ||
      current.ino !== initial.ino ||
      current.mtimeNs !== initial.mtimeNs ||
      current.size !== initial.size ||
      !(await fd.readFile()).equals(edit.before)
    )
      return false
    await snapshot(entry('writing'), '')
    await writeBytes(fd, edit.after)
  } finally {
    await fd.close()
  }
  await fs.link(entry('file'), target)
  return true
}

async function readJournal(dir: string): Promise<Journal | undefined> {
  const manifest = path.join(dir, 'journal')
  const stat = await exists(manifest)
  if (!stat?.isFile() || stat.size > 16384n) return
  const journal: Journal = JSON.parse(await fs.readFile(manifest, 'utf8'))
  if (
    journal.signature === signature &&
    typeof journal.name === 'string' &&
    path.basename(journal.name) === journal.name
  )
    return journal
}

// A stopped positional edit (or a stopped rollback) leaves one contiguous region of edited bytes.
function partialEdit(current: Buffer, before: Buffer, after: Buffer) {
  if (current.length < Math.min(before.length, after.length) || current.length > Math.max(before.length, after.length))
    return false
  let start = 0,
    end = current.length
  while (start < end && current[start] === before[start]) start++
  while (end > start && current[end - 1] === before[end - 1]) end--
  return end <= after.length && current.subarray(start, end).equals(after.subarray(start, end))
}

async function recoverWindows(dir: string, journal: Journal, target: string) {
  const entry = (name: string) => path.join(dir, name)
  const captured = await exists(entry('file'))
  if (!captured) return true
  if (!captured.isFile()) return false
  const existing = await exists(target)
  if (existing) return existing.dev === captured.dev && existing.ino === captured.ino
  if (await exists(entry('writing'))) {
    if (String(captured.ino) !== journal.inode) return false
    const fd = await fs.open(entry('file'), constants.O_RDWR | exclusive)
    try {
      const current = await fd.readFile()
      const before = await fs.readFile(entry('original'))
      const after = await fs.readFile(entry('edited'))
      if (hash(before) !== journal.original || hash(after) !== journal.edited) return false
      if (!current.equals(after) && !current.equals(before)) {
        if (journal.links !== 1 || captured.nlink !== 1n || !partialEdit(current, before, after)) return false
        await writeBytes(fd, before)
      }
      if (!current.equals(after)) {
        await fd.utimes(journal.atime, journal.mtime)
      }
      await fd.sync()
    } finally {
      await fd.close()
    }
  }
  await fs.link(entry('file'), target)
  return true
}

async function underWindowsLock(dir: string, create: boolean, operation: () => Promise<boolean>) {
  const flags = constants.O_RDWR | exclusive | (create ? constants.O_CREAT | constants.O_EXCL : 0)
  const lockName = path.join(dir, 'lock')
  const lock = await fs.open(lockName, flags)
  let clean = false
  try {
    const success = await operation()
    clean = success || (create && !(await exists(path.join(dir, 'file'))))
    if (clean) await discard(dir)
    return success
  } finally {
    await lock.close()
    if (clean) {
      await fs.unlink(lockName)
      await fs.rmdir(dir)
    }
  }
}

export async function recoverLocalEdit(parent: string, name: string) {
  if (process.platform !== 'win32' || !isEditDirectory(name)) return false
  const dir = path.join(parent, name)
  try {
    if (!(await fs.lstat(dir)).isDirectory()) return false
    const journal = await readJournal(dir)
    if (!journal) return false
    const target = await scopedLocalPath(parent, path.join(parent, journal.name))
    const missing = !(await exists(target))
    const recovered = await underWindowsLock(dir, false, () => recoverWindows(dir, journal, target))
    return recovered && missing ? target : recovered
  } catch {
    return false
  }
}

export async function editExistingFile(file: string, original: string, content: string, revision: string) {
  if (process.platform !== 'win32') return false
  const parent = path.dirname(file)
  const dir = path.join(parent, '.piclist-edit-' + randomUUID())
  await fs.mkdir(dir, { mode: 0o700 })
  let saved = false
  try {
    await protectDirectory(dir)
    saved = await underWindowsLock(dir, true, () =>
      saveWindows(dir, {
        name: path.basename(file),
        before: Buffer.from(original),
        after: Buffer.from(content),
        revision,
      }),
    )
    return saved
  } finally {
    if (!saved) {
      await recoverLocalEdit(parent, path.basename(dir))
      // Only removes an empty directory when host capabilities or a precondition check failed.
      await fs.rmdir(dir).catch(() => {})
    }
  }
}
