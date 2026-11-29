import { computed, reactive, type Ref } from 'vue'

import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'

import { useTransferTaskList } from './useTransferTaskList'

interface TransferTaskOptions {
  tableActive: Ref<boolean>
  uploadTaskList: Ref<IUploadTask[]>
  downloadTaskList: Ref<IDownloadTask[]>
  downloadDir: () => string
  onDownloadRetryFailed: () => void
  onSuccess: (action: 'copy' | 'delete') => void
}

export function useTransferTasks(options: TransferTaskOptions) {
  const { tableActive, uploadTaskList, downloadTaskList } = options

  async function cancelUploadTask(id: string) {
    if (await rendererIpc.triggerRPC<boolean>(IRPCActionType.MANAGE_CANCEL_UPLOAD_TASK, id)) {
      const task = uploadTaskList.value.find(item => item.id === id)
      if (task) task.cancelRequested = true
    }
  }

  async function cancelDownloadTask(id: string) {
    if (await rendererIpc.triggerRPC<boolean>(IRPCActionType.MANAGE_CANCEL_DOWNLOAD_TASK, id)) {
      const task = downloadTaskList.value.find(item => item.id === id)
      if (task) task.cancelRequested = true
    }
  }

  const retryingDownloads = reactive(new Set<string>())
  async function retryDownloadTask(id: string) {
    if (retryingDownloads.has(id)) return
    retryingDownloads.add(id)
    try {
      if (!(await rendererIpc.triggerRPC<boolean>(IRPCActionType.MANAGE_RETRY_DOWNLOAD_TASK, id)))
        options.onDownloadRetryFailed()
    } catch {
      options.onDownloadRetryFailed()
    } finally {
      retryingDownloads.delete(id)
    }
  }

  function revealDownload(task: IDownloadTask) {
    if (task.status === 'downloaded' && task.targetFilePath)
      rendererIpc.sendRPC(IRPCActionType.MANAGE_OPEN_DOWNLOADED_FOLDER, task.targetFilePath)
  }

  const uploadTasks = useTransferTaskList('upload', uploadTaskList, () => tableActive.value)

  const downloadTasks = useTransferTaskList('download', downloadTaskList, () => tableActive.value)

  function summarize(tasks: (IUploadTask | IDownloadTask)[]) {
    const active = tasks.filter(task => ['uploading', 'downloading', 'paused', 'queuing'].includes(task.status))
    if (!active.length) return ''
    const percent = Math.round(active.reduce((sum, task) => sum + (task.progress || 0), 0) / active.length)
    return `${active.length} · ${percent}%`
  }

  async function handleCopyUploadingTaskInfo() {
    await window.electron.clipboard.writeText(JSON.stringify(uploadTaskList.value, null, 2))
    options.onSuccess('copy')
  }

  function handleDeleteUploadedTask() {
    rendererIpc.sendRPC(IRPCActionType.MANAGE_DELETE_UPLOADED_TASK)
    options.onSuccess('delete')
  }

  function handleDeleteAllUploadedTask() {
    rendererIpc.sendRPC(IRPCActionType.MANAGE_DELETE_ALL_UPLOADED_TASK)
    options.onSuccess('delete')
  }

  async function handleCopyDownloadingTaskInfo() {
    await window.electron.clipboard.writeText(JSON.stringify(downloadTaskList.value, null, 2))
    options.onSuccess('copy')
  }

  function handleDeleteDownloadedTask() {
    rendererIpc.sendRPC(IRPCActionType.MANAGE_DELETE_DOWNLOADED_TASK)
    options.onSuccess('delete')
  }

  function handleDeleteAllDownloadedTask() {
    rendererIpc.sendRPC(IRPCActionType.MANAGE_DELETE_ALL_DOWNLOADED_TASK)
    options.onSuccess('delete')
  }

  function handleOpenDownloadedFolder() {
    rendererIpc.sendRPC(IRPCActionType.MANAGE_OPEN_DOWNLOADED_FOLDER, options.downloadDir())
  }

  return {
    uploadTasks,
    downloadTasks,
    uploadBadge: computed(() => summarize(uploadTaskList.value)),
    downloadBadge: computed(() => summarize(downloadTaskList.value)),
    cancelUploadTask,
    cancelDownloadTask,
    retryingDownloads,
    retryDownloadTask,
    revealDownload,
    handleCopyUploadingTaskInfo,
    handleDeleteUploadedTask,
    handleDeleteAllUploadedTask,
    handleCopyDownloadingTaskInfo,
    handleDeleteDownloadedTask,
    handleDeleteAllDownloadedTask,
    handleOpenDownloadedFolder,
  }
}
