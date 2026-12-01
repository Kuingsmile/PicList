import path from 'node:path'
import type { Readable } from 'node:stream'

import { defaultDir, exeDir, exePath, isPortable } from '@core/datastore/dirs'
import logger from '@core/picgo/logger'
import windowManager from 'apis/app/window/windowManager'
import axios from 'axios'
import { app } from 'electron'
import updater from 'electron-updater'
import fs from 'fs-extra'
import pkg from 'root/package.json'
import yaml from 'yaml'

import { II18nLanguage } from '#/constants/app'
import { TITLE_BAR_UPDATE_PROGRESS, UPDATE_PROGRESS } from '#/constants/ipcChannels'
import { IWindowList } from '~/constants'
import { getLanguage, t } from '~/i18n'
import {
  downloadPortableArchive,
  extractPortableArchive,
  isNewerPortableVersion,
  portableArchitecture,
  type PortableUpdate,
  portableVersion,
  selectPortableUpdate,
  startPortableInstaller,
  validatePortableAsset,
  validatePortablePayload,
} from '~/utils/portableUpdate'

const RELEASE_URL = 'https://release.piclist.cn'
const UPDATE_URL = `${RELEASE_URL}/latest`
const MAX_CHANGELOG_LENGTH = 8000

type UpdateNotification =
  | { type: 'update-available'; title: string; version: string; releaseNotes: string }
  | { type: 'update-downloaded'; title: string; version: string; message: string }
  | { type: 'update-error'; title: string; version?: string; message: string }

let portableUpdate: PortableUpdate | undefined
let checkingPortableUpdate = false
let downloadingPortableUpdate = false
let pendingPortableStage: string | undefined
let autoUpdaterConfigured = false
let updateNotificationId = 0
let availableVersion: string | undefined

const showUpdateInfo = (info: UpdateNotification, notificationId = ++updateNotificationId) => {
  if (notificationId !== updateNotificationId) return
  const updateWindow = windowManager.create(IWindowList.UPDATE_WINDOW)
  if (!updateWindow || updateWindow.isDestroyed()) return

  const send = () => {
    if (
      notificationId === updateNotificationId &&
      !updateWindow.isDestroyed() &&
      !updateWindow.webContents.isDestroyed()
    ) {
      updateWindow.webContents.send('SHOW_UPDATE_INFO', info)
    }
  }
  if (updateWindow.webContents.isLoading()) {
    updateWindow.webContents.once('did-finish-load', send)
  } else {
    send()
  }
  updateWindow.show()
}

const getReleaseNotes = async (): Promise<string> => {
  let updateLog = ''
  try {
    const url =
      getLanguage() === II18nLanguage.EN ? `${RELEASE_URL}/currentVersion_en.md` : `${RELEASE_URL}/currentVersion.md`
    const res = await axios.get(url, { responseType: 'text', timeout: 10_000, maxContentLength: 1024 * 1024 })
    if (typeof res.data === 'string') updateLog = res.data
  } catch {
    logger.error('Could not fetch the update changelog')
  }

  if (updateLog.length <= MAX_CHANGELOG_LENGTH) return updateLog
  const truncatePoint = updateLog.lastIndexOf('\n', MAX_CHANGELOG_LENGTH)
  const displayLog = updateLog.slice(0, truncatePoint > 0 ? truncatePoint : MAX_CHANGELOG_LENGTH)
  return `${displayLog}\n\n${t('main.updater.truncated')}`
}

const updateAvailableHandler = async (info: Pick<updater.UpdateInfo, 'version'>) => {
  // A slow changelog request must not overwrite a newer notification or a completed download.
  const notificationId = ++updateNotificationId
  availableVersion = info.version
  const releaseNotes = await getReleaseNotes()
  showUpdateInfo(
    {
      type: 'update-available',
      title: t('main.updater.available'),
      version: info.version,
      releaseNotes,
    },
    notificationId,
  )
}

const progressHandler = (progressObj: Pick<updater.ProgressInfo, 'percent'>) => {
  const percent = {
    progress: progressObj.percent,
  }
  windowManager.get(IWindowList.SETTING_WINDOW)?.webContents?.send(TITLE_BAR_UPDATE_PROGRESS, percent)
  windowManager.get(IWindowList.UPDATE_WINDOW)?.webContents?.send(UPDATE_PROGRESS, percent)
}

const downloadedHandler = (info: Pick<updater.UpdateDownloadedEvent, 'version'>) => {
  progressHandler({ percent: 100 })
  showUpdateInfo({
    type: 'update-downloaded',
    title: t('main.updater.downloaded'),
    version: info.version,
    message: t('main.updater.restartPrompt'),
  })
}

const showUpdateError = (version?: string) => {
  progressHandler({ percent: 0 })
  showUpdateInfo({
    type: 'update-error',
    title: t('main.updater.failed'),
    version,
    message: t('main.updater.failureMessage'),
  })
}

export function setupAutoUpdater(): void {
  if (isPortable() || autoUpdaterConfigured) return

  const { autoUpdater } = updater
  autoUpdater.setFeedURL({ provider: 'generic', url: UPDATE_URL, channel: 'latest' })
  autoUpdater.forceDevUpdateConfig = true
  autoUpdater.autoDownload = false
  // Failed differential verification restarts the download with the full installer.
  autoUpdater.disableDifferentialDownload = process.platform === 'win32'
  autoUpdater.on('update-available', updateAvailableHandler)
  autoUpdater.on('download-progress', progressHandler)
  autoUpdater.on('update-downloaded', downloadedHandler)
  autoUpdater.on('error', () => {
    progressHandler({ percent: 0 })
    logger.error('Application update failed')
  })
  autoUpdaterConfigured = true
}

export async function checkUpdateAndNotify(): Promise<void> {
  if (checkingPortableUpdate || downloadingPortableUpdate || pendingPortableStage) return
  checkingPortableUpdate = true
  // A failed check or an ineligible release must never leave an old selection active.
  portableUpdate = undefined
  try {
    portableArchitecture(process.platform, process.arch)
    const res = await axios.get(`${UPDATE_URL}/latest.yml`, {
      responseType: 'text',
      timeout: 10_000,
      maxContentLength: 1024 * 1024,
    })
    const document = yaml.parseDocument(res.data)
    if (document.errors.length) throw new Error('Invalid portable update manifest')
    portableUpdate = selectPortableUpdate(document.toJSON(), pkg.version, process.platform, process.arch)
    if (portableUpdate) await updateAvailableHandler(portableUpdate)
  } finally {
    checkingPortableUpdate = false
  }
}

/** Reads the release manifest without opening the update window. */
export async function checkForUpdates(): Promise<IUpdateCheckResult> {
  let manifest = 'latest.yml'
  if (process.platform === 'darwin') manifest = 'latest-mac.yml'
  if (process.platform === 'linux')
    manifest = process.arch === 'x64' ? 'latest-linux.yml' : `latest-linux-${process.arch}.yml`
  const res = await axios.get(`${UPDATE_URL}/${manifest}`, {
    responseType: 'text',
    timeout: 10_000,
    maxContentLength: 1024 * 1024,
  })
  const document = yaml.parseDocument(res.data)
  if (document.errors.length) throw new Error('Invalid update manifest')
  const latestVersion = portableVersion((document.toJSON() as { version?: unknown } | null)?.version)
  return {
    currentVersion: pkg.version,
    latestVersion,
    hasUpdate: isNewerPortableVersion(pkg.version, latestVersion),
  }
}

/** Opens the regular update window, which offers release notes and the download. */
export async function showUpdateDetails(): Promise<void> {
  if (isPortable()) {
    await checkUpdateAndNotify()
  } else {
    await updater.autoUpdater.checkForUpdates()
  }
}

/** Downloads the offered update; a failure reopens the update window on its error state. */
export async function downloadUpdate(): Promise<void> {
  if (isPortable()) {
    await downloadAndInstallUpdate()
    return
  }
  try {
    await updater.autoUpdater.downloadUpdate()
  } catch {
    // The updater's 'error' listener has already logged the failure.
    showUpdateError(availableVersion)
  }
}

async function discardPortableStage(stage: string): Promise<void> {
  try {
    await fs.remove(stage)
  } catch {
    logger.error('Could not remove the portable update stage')
  }
}

async function failPortableUpdate(stage?: string): Promise<void> {
  if (stage) await discardPortableStage(stage)
  logger.error('Portable update failed; the current installation has been preserved')
  showUpdateError(portableUpdate?.version)
}

function quitForPortableUpdate(stage: string): void {
  pendingPortableStage = stage
  const editor = windowManager.get(IWindowList.SETTING_WINDOW)?.webContents
  editor?.once('will-prevent-unload', event => {
    // The settings window's dialog handler has already overridden the veto if the user chose Discard.
    if (event.defaultPrevented || pendingPortableStage !== stage) return
    pendingPortableStage = undefined
    void discardPortableStage(stage)
    windowManager.get(IWindowList.UPDATE_WINDOW)?.close()
  })
  app.quit()
}

/** Called from will-quit, after every window has accepted the quit and before shutdown. */
export async function preparePortableInstallerForQuit(): Promise<boolean> {
  const stage = pendingPortableStage
  if (!stage) return true
  try {
    await startPortableInstaller(stage)
    await fs.writeFile(path.join(stage, 'install-authorized'), '')
  } catch {
    await failPortableUpdate(stage)
    pendingPortableStage = undefined
    return false
  }
  logger.info('Portable installer is ready for application exit')
  return true
}

export async function downloadAndInstallUpdate(): Promise<void> {
  if (checkingPortableUpdate || downloadingPortableUpdate || pendingPortableStage) return
  downloadingPortableUpdate = true
  let stage: string | undefined
  try {
    const update = selectPortableUpdate(portableUpdate, pkg.version, process.platform, process.arch)
    if (!update) throw new Error('No newer portable update selected')
    progressHandler({ percent: 0 })
    const releaseRes = await axios.get(
      `https://api.github.com/repos/Kuingsmile/PicList/releases/tags/${encodeURIComponent(`v${update.version}`)}`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'PicList-Updater',
        },
        timeout: 15_000,
        maxContentLength: 4 * 1024 * 1024,
      },
    )
    const expected = validatePortableAsset(releaseRes.data, update)
    const updatesDir = path.join(defaultDir(), 'updates')
    await fs.ensureDir(updatesDir)
    stage = await fs.mkdtemp(path.join(updatesDir, 'portable-'))
    const archive = path.join(stage, update.file)
    const download = await axios.get<Readable>(`${UPDATE_URL}/${encodeURIComponent(update.file)}`, {
      responseType: 'stream',
      timeout: 60_000,
      decompress: false,
      headers: { 'Accept-Encoding': 'identity' },
    })
    await downloadPortableArchive(download.data, archive, expected, percent => {
      progressHandler({ percent })
    })
    const resourcesDir = app.isPackaged
      ? path.join(process.resourcesPath, 'app.asar.unpacked', 'resources')
      : path.join(app.getAppPath(), 'resources')
    const extractor = path.join(stage, '7za.exe')
    await fs.copyFile(path.join(resourcesDir, '7za.exe'), extractor)
    const payload = path.join(stage, 'payload')
    await extractPortableArchive(extractor, archive, payload)
    await validatePortablePayload(payload, path.basename(exePath()))
    await fs.copyFile(path.join(resourcesDir, 'portable-update.ps1'), path.join(stage, 'install.ps1'))
    await fs.writeJson(path.join(stage, 'install.json'), {
      installDir: exeDir(),
      executableName: path.basename(exePath()),
      processId: process.pid,
    })
    quitForPortableUpdate(stage)
  } catch {
    pendingPortableStage = undefined
    await failPortableUpdate(stage)
  } finally {
    downloadingPortableUpdate = false
  }
}
