import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import useMessage from '@/composables/useMessage'
import type { SelectedFile } from '@/manage/composables/useBucketUploadSelection'
import { type BucketCacheScope, invalidateBucketPaths } from '@/manage/services/bucketDatabase'
import { saveConfig } from '@/manage/services/configService'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketLocation, BucketViewLifecycle } from '@/manage/types/bucket'
import { renameFile } from '@/manage/utils/fileName'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import type { UploadFile } from '#/types/transferTasks'
import { isUrl as isValidUrl } from '#/utils/url'
import { enforceBoolean } from '#/utils/values'
interface BucketUploadOptions
  extends Pick<BucketLocation, 'configMap' | 'currentPrefix' | 'currentCustomDomain'>, BucketViewLifecycle {
  cacheScope: () => BucketCacheScope
}
export function useBucketUploads({
  configMap,
  currentPrefix,
  currentCustomDomain,
  getGeneration,
  isDisposed,
  cacheScope,
}: BucketUploadOptions) {
  const manageStore = useManageStore()
  const { t } = useI18n()
  const message = useMessage()
  const isShowUploadPanel = ref(false)

  const isUploadKeepDirStructure = ref(enforceBoolean(manageStore.config.settings.isUploadKeepDirStructure ?? true))

  const dialogVisible = ref(false)

  const urlToUpload = ref('')

  const isImportingUrls = ref(false)

  const urlImportFailures = ref<IUrlImportFailure[]>([])

  async function handleUploadKeepDirChange(value: boolean) {
    if (!(await saveConfig('settings.isUploadKeepDirStructure', value))) return
    manageStore.refreshConfig()
  }

  function showUploadDialog() {
    isShowUploadPanel.value = true
  }

  function captureUploadDestination() {
    return Object.freeze({
      cache: cacheScope(),
      rename: {
        timestampRename: manageStore.config.settings.timestampRename,
        randomStringRename: manageStore.config.settings.randomStringRename,
        customRenameFormat: manageStore.config.settings.customRenameFormat,
        customRename: manageStore.config.settings.customRename,
      },
      alias: configMap.value.alias,
      bucketName: configMap.value.bucketName,
      region: configMap.value.bucketConfig.Location,
      prefix: `${currentPrefix.value.replace(/\/+$/, '')}/`,
      githubBranch: currentCustomDomain.value,
      aclForUpload: manageStore.config.picBed[configMap.value.alias].aclForUpload,
      keepDirStructure: isUploadKeepDirStructure.value,
    })
  }

  async function enqueueUploadFiles(files: SelectedFile[], destination: ReturnType<typeof captureUploadDestination>) {
    const fileArray: UploadFile[] = []
    for (const item of files) {
      const renamed = await renameFile(destination.rename, window.node.path.basename(item.name), item.path)
      const relative = destination.keepDirStructure ? (item.relativePath ?? '') : ''
      fileArray.push({
        alias: destination.alias,
        bucketName: destination.bucketName,
        region: destination.region,
        key: destination.prefix + relative.slice(0, relative.lastIndexOf('/') + 1) + renamed,
        filePath: item.path.replace(/\\/g, '/'),
        fileSize: item.size,
        fileName: item.name,
        githubBranch: destination.githubBranch,
        aclForUpload: destination.aclForUpload,
      })
    }
    const paths = fileArray.map(file => file.key)
    // Let the staging panel clear as soon as the batch is submitted. Even a failed batch can have successful files.
    void rendererIpc
      .triggerRPC<boolean>(IRPCActionType.MANAGE_UPLOAD_BUCKET_FILE, destination.alias, { fileArray })
      .catch(() => {
        if (!isDisposed()) message.error(t('pages.upload.uploadFailed'))
      })
      .finally(() => invalidateBucketPaths(destination.cache, paths))
  }

  function showUrlDialog() {
    dialogVisible.value = true
  }

  function urlImportFailureMessage(failure: IUrlImportFailure) {
    return t(`pages.manage.bucket.urlImportFailure.${failure.reason}`, { statusCode: failure.statusCode })
  }

  async function handleUploadFromUrl() {
    if (isDisposed() || isImportingUrls.value) return
    const urlList = [] as string[]
    urlToUpload.value.split('\n').forEach((item: string) => {
      if (item.trim() !== '' && isValidUrl(item.trim())) {
        urlList.push(item.trim())
      }
    })
    if (urlList.length === 0) {
      message.error(t('pages.manage.bucket.inputValidUrlMsg'))
      return
    }
    const destination = captureUploadDestination()
    const generation = getGeneration()
    isImportingUrls.value = true
    urlImportFailures.value = []
    dialogVisible.value = false
    message.info(t('pages.manage.bucket.startUploadMsg'))
    try {
      let res: IUrlImportResult
      try {
        const response = await rendererIpc.triggerRPC<IUrlImportResult>(
          IRPCActionType.MANAGE_DOWNLOAD_FILE_FROM_URL,
          urlList,
        )
        if (
          !response ||
          !Array.isArray(response.files) ||
          !Array.isArray(response.failures) ||
          response.files.length + response.failures.length !== urlList.length
        ) {
          throw new Error('Missing URL import results')
        }
        res = response
      } catch {
        res = { files: [], failures: urlList.map(url => ({ url, reason: 'request' })) }
      }
      if (res.files.length) {
        await enqueueUploadFiles(
          res.files.map(item => ({
            name: item.fileName,
            path: item.filePath.replace(/\\/g, '/'),
            size: item.fileSize,
          })),
          destination,
        )
      }
      if (isDisposed() || generation !== getGeneration()) return
      urlImportFailures.value = res.failures
      if (res.failures.length) {
        urlToUpload.value = res.failures.map(item => item.url).join('\n')
        dialogVisible.value = true
        message.error(t('pages.manage.bucket.urlImportFailedMsg', { num: res.failures.length }), { duration: 8000 })
      } else {
        urlToUpload.value = ''
        dialogVisible.value = false
        isShowUploadPanel.value = true
      }
    } catch {
      if (!isDisposed() && generation === getGeneration()) {
        dialogVisible.value = true
        message.error(t('pages.upload.uploadFailed'))
      }
    } finally {
      isImportingUrls.value = false
    }
  }
  watch(
    () => manageStore.config.settings.isUploadKeepDirStructure,
    value => {
      isUploadKeepDirStructure.value = enforceBoolean(value ?? true)
    },
  )
  async function uploadFiles(files: SelectedFile[]) {
    try {
      await enqueueUploadFiles(files, captureUploadDestination())
      return true
    } catch {
      message.error(t('pages.upload.uploadFailed'))
      return false
    }
  }
  return {
    isShowUploadPanel,
    isUploadKeepDirStructure,
    dialogVisible,
    urlToUpload,
    isImportingUrls,
    urlImportFailures,
    urlImportFailureMessage,
    handleUploadKeepDirChange,
    showUploadDialog,
    showUrlDialog,
    handleUploadFromUrl,
    uploadFiles,
  }
}
