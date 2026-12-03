import path from 'node:path'

import { dataDir } from '@core/datastore/dirs'
import { app, safeStorage } from 'electron'
import fs from 'fs-extra'

import { isRecord, quarantineTaskStore, writeAtomicTaskFile } from '~/services/taskCheckpoint'
import { withoutBackupPayload } from '~/services/uploads/backupPayload'
import { isUploadUrl } from '~/services/uploads/uploadResult'

export interface UploadFinalizationPreferences {
  copy: boolean
  notification: 'none' | 'individual' | 'batch'
  clearClipboard?: boolean
}

export interface FinalizationItem {
  role: 'ctx' | 'backupCtx'
  image: ImgInfo
  sourcePath?: string
  pasteText?: string
  prepared?: boolean
  inserted?: boolean
  hooksCompleted?: boolean
  completedScripts: string[]
}

// Only data belongs in the journal: never persist an IPicGo instance, buffers, or WebContents.
export interface UploadFinalization {
  id: string
  revision: number
  items: FinalizationItem[]
  inputs: string[]
  picBeds: Partial<Record<'ctx' | 'backupCtx', IStringKeyMap>>
  preferences: UploadFinalizationPreferences
  settings: { deleteLocalFile: boolean; pasteStyle: string; customLink?: string; notify: boolean }
  deletedSources: string[]
  effectsCompleted?: boolean
  completed?: boolean
}

const FINALIZATION_HISTORY_LIMIT = 100
const FINALIZATION_HISTORY_MAX_AGE = 7 * 24 * 60 * 60 * 1000
const FINALIZATION_CLEANUP_INTERVAL = 60 * 60 * 1000

const journalOperations = new Map<string, Promise<unknown>>()

function withJournalLock<T>(id: string, operation: () => Promise<T>): Promise<T> {
  const previous = journalOperations.get(id) ?? Promise.resolve()
  const result = previous.catch(() => {}).then(operation)
  journalOperations.set(id, result)
  const release = () => {
    if (journalOperations.get(id) === result) journalOperations.delete(id)
  }
  void result.then(release, release)
  return result
}

// Keep the latest attempt recoverable in memory, including when its first disk write fails.
const pendingFinalizations = new Map<string, UploadFinalization>()

export function retainPendingFinalization(state: UploadFinalization): void {
  pendingFinalizations.set(state.id, state)
}

export function releasePendingFinalization(id: string): void {
  pendingFinalizations.delete(id)
}

function journalPath(id: string): string {
  if (!/^[\w-]+$/.test(id)) throw new Error('Invalid upload finalization ID')
  return path.join(dataDir(), 'uploadFinalizations', `${id}.json`)
}

export function isUploadFinalization(value: unknown): value is UploadFinalization {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    /^[\w-]+$/.test(value.id) &&
    Number.isInteger(value.revision) &&
    value.revision >= 0 &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(
      item =>
        isRecord(item) &&
        ['ctx', 'backupCtx'].includes(item.role) &&
        isRecord(item.image) &&
        typeof item.image.id === 'string' &&
        isUploadUrl(item.image.imgUrl) &&
        Array.isArray(item.completedScripts) &&
        item.completedScripts.every((script: unknown) => typeof script === 'string') &&
        ['prepared', 'inserted', 'hooksCompleted'].every(
          key => item[key] === undefined || typeof item[key] === 'boolean',
        ) &&
        (item.sourcePath === undefined || typeof item.sourcePath === 'string') &&
        (item.pasteText === undefined || typeof item.pasteText === 'string'),
    ) &&
    Array.isArray(value.inputs) &&
    value.inputs.every(input => typeof input === 'string') &&
    Array.isArray(value.deletedSources) &&
    value.deletedSources.every(source => typeof source === 'string') &&
    isRecord(value.picBeds) &&
    isRecord(value.preferences) &&
    typeof value.preferences.copy === 'boolean' &&
    ['none', 'individual', 'batch'].includes(value.preferences.notification) &&
    isRecord(value.settings) &&
    typeof value.settings.deleteLocalFile === 'boolean' &&
    typeof value.settings.pasteStyle === 'string' &&
    typeof value.settings.notify === 'boolean' &&
    ['completed', 'effectsCompleted'].every(key => value[key] === undefined || typeof value[key] === 'boolean')
  )
}

export class FinalizationStorageUnavailableError extends Error {
  constructor() {
    super('Secure storage is unavailable; unlock the OS key store before retrying.')
  }
}

export function assertFinalizationStorageAvailable(): void {
  // Electron's Linux basic_text fallback provides no secret protection.
  if (
    !safeStorage.isEncryptionAvailable() ||
    (process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text')
  ) {
    throw new FinalizationStorageUnavailableError()
  }
}

export function encryptFinalizationReceipt(state: UploadFinalization): string {
  assertFinalizationStorageAvailable()
  return safeStorage.encryptString(JSON.stringify(state)).toString('base64')
}

export function recoverFinalizationReceipt(id: string, ciphertext: string): UploadFinalization {
  assertFinalizationStorageAvailable()
  const state: unknown = JSON.parse(safeStorage.decryptString(Buffer.from(ciphertext, 'base64')))
  if (!isUploadFinalization(state) || state.id !== id) throw new Error('Invalid upload recovery receipt')
  return state
}

export async function saveUploadFinalization(state: UploadFinalization): Promise<void> {
  if (!isUploadFinalization(state)) throw new Error('Invalid upload finalization')
  // Older retry journals and queue checkpoints may still contain the plugin's copies.
  for (const item of state.items) item.image = withoutBackupPayload(item.image)
  await withJournalLock(state.id, async () => {
    await app.whenReady()
    const file = journalPath(state.id)
    // Completed receipts need result metadata for idempotent replies, but no recovery-only configuration or paths.
    const saved: UploadFinalization = state.completed
      ? {
          ...state,
          inputs: [],
          picBeds: {},
          deletedSources: [],
          settings: { deleteLocalFile: false, pasteStyle: state.settings.pasteStyle, notify: false },
          preferences: { copy: false, notification: 'none' },
          items: state.items.map(({ sourcePath: _sourcePath, completedScripts: _completedScripts, ...item }) => ({
            ...item,
            completedScripts: [],
          })),
        }
      : state
    // Plugin result metadata can contain credentials. Keep it encrypted even after completion.
    const ciphertext = encryptFinalizationReceipt(saved)
    await writeAtomicTaskFile(
      file,
      JSON.stringify({ version: 1, savedAt: Date.now(), completed: !!state.completed, ciphertext }),
    )
  })
  if (state.completed) scheduleJournalCleanup()
}

function isEncryptedReceipt(data: Record<string, unknown>): data is { version: 1; ciphertext: string } {
  return data.version === 1 && typeof data.ciphertext === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(data.ciphertext)
}

export async function loadUploadFinalization(id: string): Promise<UploadFinalization | undefined> {
  const pending = pendingFinalizations.get(id)
  const file = journalPath(id)
  let data: unknown
  try {
    data = JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // Quarantining a bad receipt must not make a later retry mistake it for a never-completed transfer.
      const files = await fs.readdir(path.dirname(file)).catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return []
        throw new Error('Upload finalization is unavailable')
      })
      if (files.some(name => name.startsWith(`${id}.json.corrupt-`))) {
        // eslint-disable-next-line preserve-caught-error -- Do not attach the original error's private path.
        throw new Error('Upload finalization is quarantined')
      }
      return pending
    }
    if (error instanceof SyntaxError) quarantineTaskStore(file)
    // eslint-disable-next-line preserve-caught-error -- Parser errors can contain credentials from a legacy journal.
    throw new Error('Upload finalization is unavailable')
  }
  const encrypted = isRecord(data) && Object.hasOwn(data, 'version')
  if (isRecord(data) && encrypted) {
    if (!isEncryptedReceipt(data)) {
      quarantineTaskStore(file)
      throw new Error('Invalid upload finalization')
    }
    await app.whenReady()
    assertFinalizationStorageAvailable()
    // A locked/different OS key store is not corruption. Preserve its ciphertext for later recovery.
    let plaintext: string
    try {
      plaintext = safeStorage.decryptString(Buffer.from(data.ciphertext, 'base64'))
    } catch {
      throw new Error('Upload finalization cannot be decrypted')
    }
    try {
      data = JSON.parse(plaintext)
    } catch {
      quarantineTaskStore(file)
      throw new Error('Invalid upload finalization')
    }
  }
  if (!isUploadFinalization(data) || data.id !== id) {
    quarantineTaskStore(file)
    throw new Error('Invalid upload finalization')
  }
  const saved = pending && pending.revision > data.revision ? pending : data
  // Upgrade existing plaintext journals before any recovered side effects run.
  if (!encrypted) await saveUploadFinalization(saved)
  return saved
}

let queueFinalizations = new Set<string>()
let cleanupTimer: NodeJS.Timeout | undefined
let periodicCleanupTimer: NodeJS.Timeout | undefined
let journalCleanup: Promise<void> | undefined

export function protectQueueFinalizations(ids: string[]): void {
  queueFinalizations = new Set(ids)
  scheduleJournalCleanup()
  if (!periodicCleanupTimer) {
    periodicCleanupTimer = setInterval(scheduleJournalCleanup, FINALIZATION_CLEANUP_INTERVAL)
    periodicCleanupTimer.unref()
  }
}

function scheduleJournalCleanup(): void {
  if (cleanupTimer) return
  cleanupTimer = setTimeout(() => {
    cleanupTimer = undefined
    void pruneUploadFinalizations().catch(() => console.error('Upload finalization history cleanup failed'))
  }, 2000)
  cleanupTimer.unref()
}

export function pruneUploadFinalizations(): Promise<void> {
  if (!journalCleanup) {
    journalCleanup = pruneJournals().finally(() => {
      journalCleanup = undefined
    })
  }
  return journalCleanup
}

function journalProtected(id: string): boolean {
  return queueFinalizations.has(id) || pendingFinalizations.has(id)
}

async function completedJournalTime(file: string): Promise<number | undefined> {
  const data = await fs.readJSON(file).catch(() => undefined)
  if (!isRecord(data) || data.completed !== true) return
  const savedAt = data.savedAt
  if (data.version !== undefined) {
    if (!isEncryptedReceipt(data)) return
  } else if (!isUploadFinalization(data)) return
  if (typeof savedAt === 'number' && Number.isFinite(savedAt) && savedAt > 0) return savedAt
  return (await fs.stat(file).catch(() => undefined))?.mtimeMs
}

async function pruneJournals(): Promise<void> {
  const directory = path.join(dataDir(), 'uploadFinalizations')
  const files = await fs.readdir(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return []
    throw new Error('Upload finalization history unavailable')
  })
  const completed: { id: string; time: number }[] = []
  for (const file of files) {
    if (!/^[\w-]+\.json$/.test(file)) continue
    const id = file.slice(0, -5)
    if (journalProtected(id)) continue
    const time = await completedJournalTime(path.join(directory, file))
    if (time === undefined) continue
    completed.push({ id, time })
  }
  completed.sort((a, b) => b.time - a.time || b.id.localeCompare(a.id))
  const cutoff = Date.now() - FINALIZATION_HISTORY_MAX_AGE
  for (const [index, { id, time }] of completed.entries()) {
    if (index < FINALIZATION_HISTORY_LIMIT && time >= cutoff) continue
    await withJournalLock(id, async () => {
      if (journalProtected(id)) return
      const file = journalPath(id)
      // A retry may have rewritten this receipt since the scan. Serialize deletion with saves and recheck its age.
      if ((await completedJournalTime(file)) !== time || journalProtected(id)) return
      await fs.unlink(file).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') throw new Error('Upload finalization history cleanup failed')
      })
    })
  }
}
