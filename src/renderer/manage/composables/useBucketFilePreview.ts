import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useFilePreview } from '@/composables/useFilePreview'
import useMessage from '@/composables/useMessage'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketFile, BucketLocation } from '@/manage/types/bucket'
import {
  getBucketPreviewKind,
  type PreviewKind,
  type PreviewSource,
  usesSignedObjectUrl,
  webdavPreviewSource,
} from '@/manage/utils/filePreview'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import { getProviderCapabilities } from '#/providerCapabilities'

export function useBucketFilePreview({
  configMap,
  currentPicBedName,
  currentCustomDomain,
}: Pick<BucketLocation, 'configMap' | 'currentPicBedName' | 'currentCustomDomain'>) {
  const filePreview = useFilePreview()
  const previewItem = shallowRef<BucketFile>()
  const manageStore = useManageStore()
  const message = useMessage()
  const { t } = useI18n()
  function handleGetWebdavConfig(alias = configMap.value.alias) {
    return manageStore.config.picBed[alias]
  }

  function handleGetS3Config(item: BucketFile) {
    return {
      bucketName: item.textTarget?.bucketName ?? configMap.value.bucketName,
      region: item.textTarget?.region ?? configMap.value.bucketConfig.Location,
      key: item.key,
      customUrl: item.textTarget?.githubBranch ?? currentCustomDomain.value,
      expires: manageStore.config.settings.PreSignedExpire,
      githubPrivate: configMap.value.bucketConfig.private,
      rawUrl: item.url,
    }
  }

  async function getPreSignedUrl(item: BucketFile) {
    const url = await rendererIpc.triggerRPC<string>(
      IRPCActionType.MANAGE_GET_PRE_SIGNED_URL,
      configMap.value.alias,
      handleGetS3Config(item),
    )
    if (typeof url !== 'string' || !url.trim() || url === 'error') {
      throw new Error('Failed to generate a pre-signed URL')
    }
    return url
  }

  async function openFilePreview(item: BucketFile) {
    const fileName = (item.fileName ?? '').toLowerCase()
    const kind = getBucketPreviewKind(item)
    if (!kind) return

    try {
      const source = getPreviewSource(item, fileName, kind)
      message.success(t('pages.manage.bucket.startLoadingFile'))
      previewItem.value = item
      await filePreview.open(kind, source)
    } catch {
      handlePreviewError()
    }
  }

  function getPreviewSource(item: BucketFile, fileName: string, kind: PreviewKind): PreviewSource {
    const alias = item.textTarget?.alias ?? configMap.value.alias
    const provider = manageStore.config.picBed[alias]?.picBedName ?? currentPicBedName.value
    const capabilities = getProviderCapabilities(provider, window.electron.platform)
    const source: PreviewSource = {
      url: item.url,
      mimeType: window.node.mime.lookup(fileName) || undefined,
    }
    if (provider === 'local' && !/^https?:\/\//i.test(item.url)) {
      // Without a custom URL the item URL is a raw path; '#', '?' and '%' in it would be parsed as URL syntax.
      source.url = window.node.pathToFileURL(item.url)
      if (kind === 'text' || kind === 'markdown' || kind === 'pdf')
        source.read = () => window.node.fs.readFile(item.url)
    } else if (provider === 'webdavplist') {
      Object.assign(
        source,
        webdavPreviewSource(item.url, item.key, handleGetWebdavConfig(alias), kind === 'text' || kind === 'markdown'),
      )
    } else if (provider === 'sftp' && !/^https?:\/\//i.test(item.url)) {
      const key = item.key
      source.showLoading = true
      source.resolveUrl = async signal => {
        const url = await rendererIpc.triggerRPC<string>(IRPCActionType.MANAGE_GET_FILE_PREVIEW, alias, { key })
        if (url) {
          const cancel = () => rendererIpc.sendRPC(IRPCActionType.MANAGE_CANCEL_FILE_PREVIEW, url)
          if (signal.aborted) cancel()
          else signal.addEventListener('abort', cancel, { once: true })
        }
        return url
      }
    } else if (
      usesSignedObjectUrl(
        provider,
        !!manageStore.config.settings.isUsePreSignedUrl,
        configMap.value.bucketConfig?.private,
      )
    ) {
      const params = handleGetS3Config(item)
      source.resolveUrl = () =>
        rendererIpc.triggerRPC<string>(IRPCActionType.MANAGE_GET_PRE_SIGNED_URL, alias, {
          ...params,
          reuseSignedUrl: true,
        })
    }

    if ((kind === 'text' || kind === 'markdown') && item.textTarget && capabilities.canEditText) {
      const target = { ...item.textTarget }
      let fileRevision: string | undefined
      if (provider === 'local') {
        source.prepareSave = async () => {
          fileRevision = await rendererIpc.triggerRPC<string>(
            IRPCActionType.MANAGE_GET_TEXT_REVISION,
            target.alias,
            target,
          )
          return !!fileRevision
        }
      }
      source.save = (content, original) =>
        rendererIpc.triggerRPC<boolean>(IRPCActionType.MANAGE_SAVE_BUCKET_TEXT, target.alias, {
          ...target,
          fileRevision,
          content,
          original,
        })
    }

    return source
  }

  function handlePreviewError() {
    filePreview.close()
    message.error(t('pages.manage.bucket.loadingFailed'))
  }

  return {
    filePreview,
    previewItem,
    openFilePreview,
    handlePreviewError,
    handleGetWebdavConfig,
    handleGetS3Config,
    getPreSignedUrl,
  }
}
