import { computed, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'

import useMessage from '@/composables/useMessage'
import { getConfig } from '@/manage/services/configService'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketFile, BucketLocation } from '@/manage/types/bucket'
import { type CopyFormat, formatLink, linkFormatList, preSignedUrlFormat } from '@/manage/utils/linkFormat'

interface BucketFileCopyOptions extends Pick<BucketLocation, 'configMap'> {
  selectedItems: Ref<BucketFile[]>
  supportsPresignedUrl: () => boolean
  getPreSignedUrl: (item: BucketFile) => Promise<string>
  onCopied: () => void
  resetCopyDropdown: () => void
}

export function useBucketFileCopy({
  configMap,
  selectedItems,
  supportsPresignedUrl,
  getPreSignedUrl,
  onCopied,
  resetCopyDropdown,
}: BucketFileCopyOptions) {
  const { t } = useI18n()
  const message = useMessage()
  const manageStore = useManageStore()

  const copyMenuOptions = computed(() => [
    ...linkFormatList.map(value => ({ value, label: t(`pages.manage.bucket.linkFormat.${value}`) })),
    ...(supportsPresignedUrl()
      ? [{ value: preSignedUrlFormat, label: t('pages.manage.bucket.linkFormat.presign') }]
      : []),
  ])

  const customPasteFormat = computed(
    () =>
      manageStore.config.picBed[configMap.value.alias]?.customPasteFormat ||
      manageStore.config.settings.customPasteFormat,
  )

  async function writeClipboardText(text: string) {
    await window.electron.clipboard.writeText(text)
    message.success(t('pages.manage.bucket.copySuccess'))
  }

  async function copyToClipboard(text: string) {
    await writeClipboardText(String(text))
    onCopied()
  }

  function formatFileLink(item: BucketFile, type: string, encode: boolean, format: string | undefined) {
    return formatLink(item.url, item.fileName, type, encode, format, item.key || item.Key)
  }

  async function copyLink(item: BucketFile, type: string) {
    const encode = !!(await getConfig('settings.isEncodeUrl'))
    await copyToClipboard(formatFileLink(item, type, encode, customPasteFormat.value))
    resetCopyDropdown()
  }

  async function copyPreSignedUrl(item: BucketFile) {
    try {
      await copyToClipboard(await getPreSignedUrl(item))
    } catch {
      message.error(t('pages.manage.bucket.copyPreSignedUrlFailed'))
    }
  }

  async function handleBatchCopyInfo() {
    const items = selectedItems.value
    if (!items.length) {
      message.warning(t('pages.manage.bucket.selectFileMsg'))
      return
    }
    const info = Object.fromEntries(items.map(item => [item.fileName, item]))
    await writeClipboardText(JSON.stringify(info, null, 2))
  }

  async function handleBatchCopyLink(type: CopyFormat) {
    const items = selectedItems.value
    if (!items.length) {
      message.warning(t('pages.manage.bucket.selectFileMsg'))
      return
    }
    const signed = type === preSignedUrlFormat
    try {
      const links: string[] = []
      const format = customPasteFormat.value
      const encode = !signed && !!(await getConfig('settings.isEncodeUrl'))
      for (const item of items) {
        if (item.isDir) continue
        // Signed URLs must reach the clipboard exactly as returned by the provider.
        const link = signed ? await getPreSignedUrl(item) : formatFileLink(item, type, encode, format)
        links.push(link)
      }
      await writeClipboardText(links.join('\n'))
    } catch {
      message.error(t(signed ? 'pages.manage.bucket.copyPreSignedUrlFailed' : 'pages.manage.bucket.copyFailed'))
    }
  }

  return { copyMenuOptions, copyToClipboard, copyLink, copyPreSignedUrl, handleBatchCopyInfo, handleBatchCopyLink }
}
