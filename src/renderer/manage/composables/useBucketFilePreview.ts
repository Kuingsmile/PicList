import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useFilePreview } from '@/composables/useFilePreview'
import useMessage from '@/composables/useMessage'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketFile, BucketLocation } from '@/manage/types/bucket'
import type { PreviewKind, PreviewSource } from '@/manage/utils/filePreview'
import { audioExt, textFileExt, videoExt } from '@/manage/utils/fileTypes'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import { getProviderCapabilities } from '#/providerCapabilities'

export function useBucketFilePreview({
  configMap,
  currentPicBedName,
  currentCustomDomain,
}: Pick<BucketLocation, 'configMap' | 'currentPicBedName' | 'currentCustomDomain'>) {
  const filePreview = useFilePreview()
  const previewFileName = ref('')
  const manageStore = useManageStore()
  const message = useMessage()
  const { t } = useI18n()
  function handleGetWebdavConfig() {
    return manageStore.config.picBed[configMap.value.alias]
  }

  function handleGetS3Config(item: BucketFile) {
    return {
      bucketName: configMap.value.bucketName,
      region: configMap.value.bucketConfig.Location,
      key: item.key,
      customUrl: currentCustomDomain.value,
      expires: manageStore.config.settings.PreSignedExpire,
      githubPrivate: configMap.value.bucketConfig.private,
      rawUrl: item.url,
    }
  }

  function getPreSignedUrl(item: BucketFile) {
    return rendererIpc.triggerRPC<string>(
      IRPCActionType.MANAGE_GET_PRE_SIGNED_URL,
      configMap.value.alias,
      handleGetS3Config(item),
    )
  }

  async function openFilePreview(item: BucketFile) {
    const fileName = (item.fileName ?? '').toLowerCase()
    const extension = window.node.path.extname(fileName)
    let kind: PreviewKind
    if (item.isImage) kind = 'image'
    else if (extension === '.md') kind = 'markdown'
    else if (textFileExt.includes(extension) || textFileExt.includes(fileName)) kind = 'text'
    else if (videoExt.includes(extension)) kind = 'video'
    else if (audioExt.includes(extension)) kind = 'audio'
    else return

    const provider = currentPicBedName.value
    const source: PreviewSource = {
      url: item.url,
      mimeType: window.node.mime.lookup(fileName) || undefined,
    }
    if (provider === 'local' && !/^https?:\/\//i.test(item.url)) {
      // Without a custom URL the item URL is a raw path; '#', '?' and '%' in it would be parsed as URL syntax.
      source.url = window.node.pathToFileURL(item.url)
    } else if (provider === 'webdavplist') {
      const { authType, username, password } = handleGetWebdavConfig()
      source.webdav = { authType, username, password }
    } else if (provider === 'sftp' && !/^https?:\/\//i.test(item.url)) {
      const alias = configMap.value.alias
      const key = item.key
      source.read = () => rendererIpc.triggerRPC<Uint8Array>(IRPCActionType.MANAGE_GET_FILE_PREVIEW, alias, { key })
    } else if (
      (manageStore.config.settings.isUsePreSignedUrl && getProviderCapabilities(provider).supportsPresignedUrl) ||
      (provider === 'github' && configMap.value.bucketConfig.private)
    ) {
      const alias = configMap.value.alias
      const params = handleGetS3Config(item)
      source.sign = () =>
        rendererIpc.triggerRPC<string>(IRPCActionType.MANAGE_GET_PRE_SIGNED_URL, alias, {
          ...params,
          reuseSignedUrl: true,
        })
    }

    try {
      message.success(t('pages.manage.bucket.startLoadingFile'))
      previewFileName.value = item.fileName ?? ''
      await filePreview.open(kind, source)
    } catch {
      handlePreviewError()
    }
  }

  function handlePreviewError() {
    filePreview.close()
    message.error(t('pages.manage.bucket.loadingFailed'))
  }

  return {
    filePreview,
    previewFileName,
    openFilePreview,
    handlePreviewError,
    handleGetWebdavConfig,
    handleGetS3Config,
    getPreSignedUrl,
  }
}
