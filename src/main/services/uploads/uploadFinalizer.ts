import { randomUUID } from 'node:crypto'
import { realpath, stat } from 'node:fs/promises'
import path from 'node:path'

import { GalleryDB } from '@core/datastore'
import picgo from '@core/picgo'
import windowManager from 'apis/app/window/windowManager'
import { Notification, type WebContents } from 'electron'
import fs from 'fs-extra'
import { cloneDeep, get } from 'lodash-es'
import type { IPicGo } from 'piclist'

import { IPasteStyle } from '#/constants/app'
import { UPDATE_GALLERY, UPLOAD_FILES } from '#/constants/ipcChannels'
import { IWindowList } from '~/constants'
import { t } from '~/i18n'
import { withoutBackupPayload } from '~/services/uploads/backupPayload'
import { sendToWindow } from '~/services/uploads/uploadJob'
import {
  type FinalizationItem,
  releasePendingFinalization,
  retainPendingFinalization,
  saveUploadFinalization,
  type UploadFinalization,
  type UploadFinalizationPreferences,
} from '~/services/uploads/uploadReceiptStore'
import { getUploadedSourcePath, isUploadUrl } from '~/services/uploads/uploadResult'
import { handleCopyUrl } from '~/utils/clipboard'
import { handleUrlEncodeWithSetting } from '~/utils/network'
import pasteTemplate from '~/utils/pasteTemplate'
import { runScriptInStage } from '~/utils/runScript'

export {
  assertFinalizationStorageAvailable,
  encryptFinalizationReceipt,
  FinalizationStorageUnavailableError,
  isUploadFinalization,
  loadUploadFinalization,
  protectQueueFinalizations,
  pruneUploadFinalizations,
  recoverFinalizationReceipt,
  saveUploadFinalization,
  type UploadFinalization,
  type UploadFinalizationPreferences,
} from '~/services/uploads/uploadReceiptStore'

export const interactiveUploadPreferences: UploadFinalizationPreferences = { copy: true, notification: 'batch' }
export const backgroundUploadPreferences: UploadFinalizationPreferences = { copy: false, notification: 'none' }

export class UploadFinalizationError extends Error {
  readonly stage = 'finalization'

  constructor(
    readonly finalization: UploadFinalization,
    cause: unknown,
  ) {
    super('Remote upload completed, but finalization failed. Retry finalization without uploading again.', { cause })
  }
}

export function createUploadFinalization(
  result: IuploadReturnCtxResult,
  inputs: readonly string[],
  preferences: UploadFinalizationPreferences,
  id: string = randomUUID(),
): UploadFinalization {
  const settings = picgo.getConfig<any>()?.settings || {}
  const sourceInputs = result.sourceInputs || [...inputs]
  const state: UploadFinalization = {
    id,
    revision: 0,
    items: [],
    inputs: [...sourceInputs],
    picBeds: {},
    preferences: { ...preferences },
    settings: {
      deleteLocalFile: !!settings.deleteLocalFile,
      pasteStyle: settings.pasteStyle || IPasteStyle.MARKDOWN,
      customLink: settings.customLink,
      notify: settings.uploadResultNotification !== false,
    },
    deletedSources: [],
  }
  for (const role of ['ctx', 'backupCtx'] as const) {
    const ctx = result[role]
    const output = ctx?.output || []
    if (ctx) state.picBeds[role] = cloneDeep(ctx.getConfig<IStringKeyMap>('picBed') || {})
    output.forEach((image, index) => {
      if (!isUploadUrl(image?.imgUrl)) return
      const { buffer: _buffer, base64Image: _base64Image, ...metadata } = withoutBackupPayload(image)
      state.items.push({
        role,
        // New IDs distinguish repeated uploads, while retries reuse these exact records.
        image: { ...cloneDeep(metadata), id: randomUUID() },
        sourcePath: getUploadedSourcePath(sourceInputs, image, index, output.length),
        completedScripts: [],
      })
    })
  }
  if (!state.items.length) throw new Error('Upload failed - no result returned')
  return state
}

function restoredContext(state: UploadFinalization, role: FinalizationItem['role']): IPicGo {
  // Hooks retried after restart see the original uploader configuration and outputs.
  const ctx: IPicGo = Object.create(picgo)
  const config = { ...picgo.getConfig<any>(), picBed: cloneDeep(state.picBeds[role] || {}) }
  ctx.getConfig = (key?: string) => (key ? get(config, key) : config)
  ctx.input = [...state.inputs]
  ctx.rawInput = [...state.inputs]
  ctx.rawInputPath = [...state.inputs]
  ctx.output = state.items.filter(item => item.role === role).map(item => cloneDeep(item.image))
  ctx.processedInput = cloneDeep(ctx.output)
  return ctx
}

function resultItems(state: UploadFinalization): FinalizationItem[] {
  const primary = state.items.filter(item => item.role === 'ctx')
  // A successful secondary upload still needs finalization when the primary failed.
  return primary.length ? primary : state.items
}

async function fileIdentity(file: string): Promise<string> {
  try {
    const { dev, ino } = await stat(file, { bigint: true })
    // Some filesystems don't supply inode numbers. Use the canonical path there.
    return ino === 0n ? await realpath(file) : `${dev}:${ino}`
  } catch (error: any) {
    if (error.code !== 'ENOENT') throw error
    return path.resolve(file)
  }
}

async function getLocalDestinations(items: FinalizationItem[]): Promise<Set<string>> {
  const destinations = new Set<string>()
  for (const { image } of items) {
    if (image.type !== 'local') continue
    // Local records the committed path in hash even when imgUrl is a custom public URL.
    const file = [image.hash, image.imgUrl].find(
      (value): value is string => typeof value === 'string' && path.isAbsolute(value),
    )
    if (file) {
      destinations.add(path.resolve(file))
      destinations.add(await fileIdentity(file))
    }
  }
  return destinations
}

function publishGallery(origin?: WebContents): void {
  const tray = windowManager.get(IWindowList.TRAY_WINDOW)?.webContents
  const setting = windowManager.get(IWindowList.SETTING_WINDOW)?.webContents
  sendToWindow(tray, UPLOAD_FILES)
  sendToWindow(setting, UPDATE_GALLERY)
  if (origin && origin !== tray && origin !== setting) {
    sendToWindow(origin, UPLOAD_FILES)
    sendToWindow(origin, UPDATE_GALLERY)
  }
}

function notifySuccess(state: UploadFinalization): void {
  if (!state.settings.notify || state.preferences.notification === 'none') return
  const items = resultItems(state)
  if (state.preferences.notification === 'batch' && items.length > 3) {
    new Notification({ title: t('main.notification.multipleUploadSuccess', { num: items.length }), body: '' }).show()
  } else {
    for (const { image } of items) {
      new Notification({ title: t('main.notification.uploadSuccess'), body: image.shortUrl || image.imgUrl! }).show()
    }
  }
}

interface FinalizationOptions {
  contexts?: IuploadReturnCtxResult
  origin?: WebContents
  assertActive?: () => void
  checkpoint?: () => void | Promise<void>
  journalAlreadySaved?: boolean
}

const activeFinalizations = new Map<string, Promise<IStringKeyMap[]>>()

// This function never performs a transfer. The same saved state can be retried after any failure.
export function finalizeUpload(state: UploadFinalization, options: FinalizationOptions = {}): Promise<IStringKeyMap[]> {
  const active = activeFinalizations.get(state.id)
  if (active) return active
  retainPendingFinalization(state)
  const pending = finishUpload(state, options).then(
    results => {
      activeFinalizations.delete(state.id)
      releasePendingFinalization(state.id)
      return results
    },
    error => {
      activeFinalizations.delete(state.id)
      throw error
    },
  )
  activeFinalizations.set(state.id, pending)
  return pending
}

async function finishUpload(state: UploadFinalization, options: FinalizationOptions): Promise<IStringKeyMap[]> {
  const assertActive = () => options.assertActive?.()
  const checkpoint = async () => {
    state.revision++
    await saveUploadFinalization(state)
    await options.checkpoint?.()
    assertActive()
  }
  try {
    // Save the completed remote result before formatting, gallery writes, hooks or source deletion.
    if (!options.journalAlreadySaved) await checkpoint()
    let preparedSinceSave = false
    for (const item of state.items) {
      assertActive()
      if (!item.prepared) {
        const previousShortUrl = item.image.shortUrl
        const [text, shortUrl] = await pasteTemplate(state.settings.pasteStyle, item.image, state.settings.customLink)
        item.image.shortUrl = shortUrl
        item.pasteText = text
        item.prepared = true
        preparedSinceSave = true
        // Creating a remote short link can have a side effect of its own.
        if (shortUrl && shortUrl !== previousShortUrl) {
          await checkpoint()
          preparedSinceSave = false
        }
      }
    }
    if (preparedSinceSave) await checkpoint()
    const pending = state.items.filter(item => !item.inserted)
    if (pending.length) {
      const db = GalleryDB.getInstance()
      await db.withSnapshot(async ({ data }) => {
        assertActive()
        // An insert may have committed before its journal. Keep existing records (and any later edits).
        const records = new Map(data.map(record => [record.id, record]))
        const missing = pending.filter(item => !records.has(item.image.id!))
        if (missing.length) {
          const inserted = await db.insertMany(missing.map(item => cloneDeep(item.image)))
          for (const record of inserted) records.set(record.id, record)
        }
        for (const item of pending) {
          item.image = records.get(item.image.id!)!
          item.inserted = true
        }
      })
      await checkpoint()
    }
    assertActive()
    publishGallery(options.origin)
    // All primary and secondary metadata must be durable before hooks and cleanup.
    let ranHooks = false
    for (const item of state.items) {
      assertActive()
      if (item.hooksCompleted) continue
      const live = options.contexts?.[item.role]
      // Give scripts finalized records without replacing an in-flight plugin's ctx.output.
      const ctx: IPicGo = live ? Object.create(live) : restoredContext(state, item.role)
      if (live)
        ctx.output = state.items.filter(output => output.role === item.role).map(output => cloneDeep(output.image))
      await runScriptInStage(
        'onUploadSuccess',
        ctx,
        { galleryItem: cloneDeep(item.image), finalizationId: state.id },
        {
          completedScripts: item.completedScripts,
          onScriptCompleted: async script => {
            item.completedScripts.push(script)
            await checkpoint()
          },
          throwOnError: true,
        },
      )
      item.hooksCompleted = true
      ranHooks = true
    }
    // A failed checkpoint or hook never authorizes deleting a source.
    if (ranHooks) await checkpoint()
    if (state.settings.deleteLocalFile) {
      const destinations = await getLocalDestinations(state.items)
      const sources = new Set(state.items.map(item => item.sourcePath).filter((source): source is string => !!source))
      for (const source of sources) {
        assertActive()
        if (state.deletedSources.includes(source) || !path.isAbsolute(source)) continue
        if (destinations.size) {
          if (destinations.has(path.resolve(source)) || destinations.has(await fileIdentity(source))) continue
          assertActive()
        }
        try {
          // Only unlink files; never recursively remove a directory supplied as an upload input.
          await fs.unlink(source)
        } catch (error: any) {
          if (error.code !== 'ENOENT') throw error
        }
        state.deletedSources.push(source)
        await checkpoint()
      }
    }
    assertActive()
    if (!state.effectsCompleted) {
      if (state.preferences.clearClipboard) {
        sendToWindow(windowManager.get(IWindowList.TRAY_WINDOW)?.webContents, 'clipboardFiles', [])
      }
      if (state.preferences.copy)
        await handleCopyUrl(
          resultItems(state)
            .map(item => item.pasteText)
            .join('\n'),
        )
      notifySuccess(state)
      state.effectsCompleted = true
    }
    state.completed = true
    await checkpoint()
    return resultItems(state).map(({ image }) => ({
      url: handleUrlEncodeWithSetting(image.imgUrl!),
      fullResult: cloneDeep(image),
    }))
  } catch (error) {
    // Preserve cancellation semantics at the request boundary.
    assertActive()
    throw new UploadFinalizationError(state, error)
  }
}
