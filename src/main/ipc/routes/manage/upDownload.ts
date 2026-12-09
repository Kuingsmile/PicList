import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'

import { app, dialog, shell } from 'electron'
import fs from 'fs-extra'

import type { TransferListKind } from '#/types/transferTasks'
import { IRPCActionType, IRPCType } from '~/constants'
import getManageApi from '~/manage'
import UpDownTaskQueue from '~/manage/datastore/upDownTaskQueue'
import { transferScheduler } from '~/manage/transferScheduler'
import { downloadFileFromUrl } from '~/manage/utils/common'
import { downloadRetryParams, retryDownloadId } from '~/manage/utils/downloadRetry'

function transferList(kind: TransferListKind, token: string) {
  if (!['upload', 'download'].includes(kind) || typeof token !== 'string' || !token || token.length > 128)
    throw new Error('Invalid transfer subscription')
  const queue = UpDownTaskQueue.getInstance()
  return kind === 'upload' ? queue.uploads : queue.downloads
}

export default [
  {
    action: IRPCActionType.MANAGE_WATCH_TRANSFER_TASKS,
    handler: async (event: IIPCEvent, [kind, token]: [TransferListKind, string]) =>
      transferList(kind, token).subscribe(event.sender, token),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_UNWATCH_TRANSFER_TASKS,
    handler: async (event: IIPCEvent, [kind, token]: [TransferListKind, string]) =>
      transferList(kind, token).unsubscribe(event.sender, token),
  },
  {
    action: IRPCActionType.MANAGE_RETRY_DOWNLOAD_TASK,
    type: IRPCType.INVOKE,
    handler: async (_: IIPCEvent, [id]: [string]) => {
      const queue = UpDownTaskQueue.getInstance()
      const task = queue.getDownloadTask(id)
      if (!task?.accountId || !['failed', 'canceled'].includes(task.status)) return false
      const params = downloadRetryParams(task)
      if (!params) return false
      const config = await getManageApi()
      const api = config.forAccount(task.accountId)
      if (api.picBedName !== task.provider || queue.getDownloadTask(id) !== task) return false
      return api.downloadBucketFile({
        ...params,
        [retryDownloadId]: id,
        maxDownloadFileCount: config.getConfig<number>('settings.maxDownloadFileCount') || 5,
      })
    },
  },
  {
    action: IRPCActionType.MANAGE_CANCEL_DOWNLOAD_TASK,
    handler: async (_: IIPCEvent, args: [id: string]) => transferScheduler.cancel(args[0]),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_CANCEL_UPLOAD_TASK,
    handler: async (_: IIPCEvent, args: [id: string]) => transferScheduler.cancel(args[0]),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_OPEN_FILE_SELECT_DIALOG,
    handler: async (_: IIPCEvent, args: [config?: Electron.OpenDialogOptions]) => {
      const res = await dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
        ...args[0],
      })
      return res.canceled ? [] : res.filePaths
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_GET_UPLOAD_TASK_LIST,
    handler: async () => {
      return UpDownTaskQueue.getInstance().getAllUploadTask()
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_GET_DOWNLOAD_TASK_LIST,
    handler: async () => {
      return UpDownTaskQueue.getInstance().getAllDownloadTask()
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_DELETE_UPLOADED_TASK,
    handler: async () => {
      UpDownTaskQueue.getInstance().clearUploadTaskQueue()
    },
  },
  {
    action: IRPCActionType.MANAGE_DELETE_ALL_UPLOADED_TASK,
    handler: async () => {
      UpDownTaskQueue.getInstance().clearUploadTaskQueue()
    },
  },
  {
    action: IRPCActionType.MANAGE_DELETE_DOWNLOADED_TASK,
    handler: async () => {
      UpDownTaskQueue.getInstance().clearDownloadTaskQueue()
    },
  },
  {
    action: IRPCActionType.MANAGE_DELETE_ALL_DOWNLOADED_TASK,
    handler: async () => {
      UpDownTaskQueue.getInstance().clearDownloadTaskQueue()
    },
  },
  {
    action: IRPCActionType.MANAGE_SELECT_DOWNLOAD_FOLDER,
    handler: async () => {
      const res = await dialog.showOpenDialog({
        properties: ['openDirectory'],
      })
      return res.filePaths[0]
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_GET_DEFAULT_DOWNLOAD_FOLDER,
    handler: async () => {
      return app.getPath('downloads')
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_REVEAL_DOWNLOADED_FILE,
    handler: async (_: IIPCEvent, [filePath]: [string]) => shell.showItemInFolder(filePath),
  },
  {
    action: IRPCActionType.MANAGE_OPEN_DOWNLOADED_FOLDER,
    handler: async (_: IIPCEvent, [path]: [path?: string]) => {
      const directory = path || app.getPath('downloads')
      await fs.ensureDir(directory)
      const error = await shell.openPath(directory)
      if (error) throw new Error(error)
    },
  },
  {
    action: IRPCActionType.MANAGE_DOWNLOAD_FILE_FROM_URL,
    handler: async (_: IIPCEvent, args: [urls: string[]]) => {
      return await downloadFileFromUrl(args[0])
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_HASH_UPLOAD_FILE,
    handler: async (_: IIPCEvent, [filePath, algorithms]: [string, string[]]) => {
      if (
        !Array.isArray(algorithms) ||
        !algorithms.length ||
        algorithms.length > 3 ||
        !algorithms.every(name => ['md5', 'sha1', 'sha256'].includes(name))
      )
        throw new Error('Invalid hash algorithms')
      const hashes = [...new Set(algorithms)].map(name => ({ name, hash: createHash(name) }))
      for await (const chunk of createReadStream(filePath)) {
        for (const { hash } of hashes) hash.update(chunk)
      }
      return Object.fromEntries(hashes.map(({ name, hash }) => [name, hash.digest('hex')]))
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.MANAGE_CONVERT_PATH_TO_BASE64,
    handler: async (_: IIPCEvent, args: [filePath: string]) => {
      return fs.readFileSync(args[0], 'base64')
    },
    type: IRPCType.INVOKE,
  },
]
