<template>
  <CustomModal
    v-model:visible="isShowFileInfo"
    :title="displayTitle"
    :description="fileInfo.objectKey"
    width="720px"
    height="auto"
    max-height="85vh"
  >
    <template #header>
      <div class="flex min-w-0 items-center gap-3.5">
        <!-- File / Thumbnail Visual -->
        <component
          :is="canPreview ? 'button' : 'div'"
          v-tooltip="canPreview ? t('pages.manage.bucket.preview') : undefined"
          :type="canPreview ? 'button' : undefined"
          :aria-label="canPreview ? `${t('pages.manage.bucket.preview')}: ${displayTitle}` : undefined"
          class="group/thumb relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-secondary bg-bg-secondary"
          :class="
            canPreview
              ? 'cursor-pointer transition-all duration-fast ease-apple hover:border-accent focus-visible:focus-ring'
              : ''
          "
          @click="canPreview && emit('preview', currentShowedFileInfo as BucketFile)"
        >
          <FolderIcon
            v-if="fileInfo.isDir"
            :size="24"
            :stroke-width="1.75"
            class="fill-accent/15 text-accent"
            aria-hidden="true"
          />
          <ImagePreSign
            v-else-if="thumbnailMode === 'presign' && configMap && getS3Config"
            :is-show-thumbnail="isShowThumbnail"
            :item="currentShowedFileInfo as BucketFile"
            :alias="configMap.alias"
            :cache="signedThumbnails"
            :url="currentShowedFileInfo.url"
            :config="getS3Config(currentShowedFileInfo as BucketFile)"
          />
          <img
            v-else-if="thumbnailMode === 'public'"
            :referrerpolicy="getPreviewReferrerPolicy(currentShowedFileInfo.url)"
            :src="getThumbnailUrl(currentShowedFileInfo.url)"
            alt=""
            class="h-full w-full object-cover"
            decoding="async"
            draggable="false"
            @error="fallbackToFileIcon"
          />
          <ImageWebdav
            v-else-if="thumbnailMode === 'webdav' && getWebdavConfig"
            :is-show-thumbnail="isShowThumbnail"
            :item="currentShowedFileInfo as BucketFile"
            :config="getWebdavConfig()"
            :cache="webdavThumbnails"
            :url="currentShowedFileInfo.url"
          />
          <ImageLocal
            v-else-if="thumbnailMode === 'local'"
            :is-show-thumbnail="isShowThumbnail"
            :item="currentShowedFileInfo as BucketFile"
            :local-path="currentShowedFileInfo.key"
          />
          <img v-else :src="fileIconSrc" alt="" class="h-8 w-8 object-contain" decoding="async" draggable="false" />
          <span
            v-if="canPreview"
            class="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity duration-fast group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100"
            aria-hidden="true"
          >
            <EyeIcon :size="16" />
          </span>
        </component>

        <div class="min-w-0 flex-1">
          <DialogTitle v-tooltip.overflow="displayTitle" as="h3" class="m-0 truncate text-base font-semibold text-main">
            {{ displayTitle }}
          </DialogTitle>
          <div v-if="fileInfo.objectKey" class="mt-1 flex min-w-0 items-center gap-1">
            <DialogDescription
              v-tooltip.overflow="fileInfo.objectKey"
              as="p"
              class="m-0 min-w-0 truncate font-mono text-xs text-secondary"
            >
              {{ fileInfo.objectKey }}
            </DialogDescription>
            <button
              v-tooltip="
                isCopied('header-key')
                  ? t('pages.manage.bucket.fileInfoDialog.copied')
                  : t('pages.manage.bucket.fileInfoDialog.copyKey')
              "
              type="button"
              class="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-tertiary transition-colors duration-fast hover:bg-accent/15 hover:text-accent focus-visible:focus-ring"
              :class="isCopied('header-key') ? 'text-success!' : ''"
              :aria-label="t('pages.manage.bucket.fileInfoDialog.copyKey')"
              @click="copyField('header-key', fileInfo.objectKey)"
            >
              <CheckIcon v-if="isCopied('header-key')" :size="12" aria-hidden="true" />
              <CopyIcon v-else :size="12" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </template>

    <div class="flex flex-col">
      <!-- Sticky Summary & Actions Bar -->
      <div
        class="z-10 flex flex-col gap-3 border-b border-border-secondary bg-bg-tertiary/95 px-5 py-3.5 backdrop-blur-sm md:sticky md:top-0"
      >
        <!-- Fact Chips -->
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex h-[26px] items-center gap-1.5 rounded-md border px-2 text-xs font-semibold"
            :class="
              fileInfo.isDir
                ? 'border-accent/25 bg-accent/10 text-accent'
                : 'border-border-secondary bg-bg-secondary text-main'
            "
          >
            <FolderIcon v-if="fileInfo.isDir" :size="13" aria-hidden="true" />
            <FileIcon v-else :size="13" class="text-secondary" aria-hidden="true" />
            {{ fileInfo.isDir ? t('common.fileTable.folder') : fileInfo.extension || t('common.fileTable.type') }}
          </span>
          <span
            v-for="fact in facts"
            :key="fact.id"
            v-tooltip="fact.tooltip"
            class="inline-flex h-[26px] items-center gap-1.5 rounded-md border border-border-secondary bg-bg-secondary px-2 text-xs text-secondary tabular-nums"
          >
            <component :is="fact.icon" :size="13" class="shrink-0 text-tertiary" aria-hidden="true" />
            {{ fact.value }}
          </span>
        </div>

        <!-- Quick Actions + View Switcher -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="canPreview"
            type="button"
            :class="actionButtonClass"
            @click="emit('preview', currentShowedFileInfo as BucketFile)"
          >
            <EyeIcon :size="14" class="text-secondary" aria-hidden="true" />
            {{ t('pages.manage.bucket.preview') }}
          </button>

          <ToolbarMenu
            v-if="!fileInfo.isDir && copyMenuOptions.length > 0"
            :options="copyMenuOptions"
            :label="t('pages.manage.bucket.fileInfoDialog.copyLink')"
            @select="handleCopyFormat"
          >
            <Link2Icon :size="14" class="text-secondary" aria-hidden="true" />
            {{ t('pages.manage.bucket.fileInfoDialog.copyLink') }}
          </ToolbarMenu>

          <button v-if="showDownloadAction" type="button" :class="actionButtonClass" @click="handleDownload">
            <DownloadIcon :size="14" class="text-secondary" aria-hidden="true" />
            {{ t('common.fileTable.download') }}
          </button>

          <button
            v-if="fileInfo.primaryBrowserUrl"
            type="button"
            :class="actionButtonClass"
            @click="openExternalUrl(fileInfo.primaryBrowserUrl)"
          >
            <ExternalLinkIcon :size="14" class="text-secondary" aria-hidden="true" />
            {{ t('pages.manage.bucket.fileInfoDialog.openInBrowser') }}
          </button>

          <div
            role="tablist"
            :aria-label="t('pages.manage.bucket.fileInfo')"
            class="ml-auto flex h-[32px] items-center gap-0.5 rounded-lg border border-border-secondary bg-bg-secondary p-0.5"
          >
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'details'"
              :class="tabButtonClass(activeTab === 'details')"
              @click="activeTab = 'details'"
            >
              <LayoutListIcon :size="14" aria-hidden="true" />
              {{ t('pages.manage.bucket.fileInfoDialog.details') }}
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'json'"
              :class="tabButtonClass(activeTab === 'json')"
              @click="activeTab = 'json'"
            >
              <BracesIcon :size="14" aria-hidden="true" />
              {{ t('pages.manage.bucket.fileInfoDialog.rawJson') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Details Tab -->
      <div v-if="activeTab === 'details'" role="tabpanel" class="flex flex-col gap-4 p-5">
        <!-- Links Section -->
        <section
          v-if="fileInfo.links.length > 0"
          class="overflow-hidden rounded-xl border border-border-secondary bg-bg-secondary"
        >
          <div class="flex items-center gap-2 border-b border-border-secondary px-4 py-2.5">
            <Link2Icon :size="14" class="shrink-0 text-accent" aria-hidden="true" />
            <h4 class="m-0 text-xs font-semibold tracking-wide text-secondary uppercase">
              {{ t('pages.manage.bucket.fileInfoDialog.links') }}
            </h4>
          </div>
          <dl class="m-0 divide-y divide-border-secondary">
            <div
              v-for="entry in fileInfo.links"
              :key="entry.id"
              class="group/row flex items-start gap-3 px-4 py-2.5 transition-colors duration-fast hover:bg-accent/5"
            >
              <div class="min-w-0 flex-1">
                <dt class="text-xs font-medium text-secondary">{{ resolveLabel(entry) }}</dt>
                <dd class="m-0 mt-1 min-w-0">
                  <code class="block font-mono text-xs leading-relaxed break-all text-main select-all">{{
                    entry.value
                  }}</code>
                </dd>
              </div>
              <div class="flex shrink-0 items-center gap-1 pt-0.5">
                <button
                  v-if="entry.openableUrl"
                  v-tooltip="t('pages.manage.bucket.fileInfoDialog.openInBrowser')"
                  type="button"
                  :class="rowIconButtonClass"
                  :aria-label="`${t('pages.manage.bucket.fileInfoDialog.openInBrowser')}: ${resolveLabel(entry)}`"
                  @click="openExternalUrl(entry.openableUrl)"
                >
                  <ExternalLinkIcon :size="14" aria-hidden="true" />
                </button>
                <button
                  v-tooltip="isCopied(entry.id) ? t('pages.manage.bucket.fileInfoDialog.copied') : t('common.copy')"
                  type="button"
                  :class="[rowIconButtonClass, isCopied(entry.id) ? 'bg-success/15! text-success! opacity-100!' : '']"
                  :aria-label="`${t('common.copy')}: ${resolveLabel(entry)}`"
                  @click="copyField(entry.id, entry.copyValue)"
                >
                  <CheckIcon v-if="isCopied(entry.id)" :size="14" aria-hidden="true" />
                  <CopyIcon v-else :size="14" aria-hidden="true" />
                </button>
              </div>
            </div>
          </dl>
        </section>

        <!-- General Properties Section -->
        <section
          v-if="fileInfo.general.length > 0"
          class="overflow-hidden rounded-xl border border-border-secondary bg-bg-secondary"
        >
          <div class="flex items-center gap-2 border-b border-border-secondary px-4 py-2.5">
            <InfoIcon :size="14" class="shrink-0 text-accent" aria-hidden="true" />
            <h4 class="m-0 text-xs font-semibold tracking-wide text-secondary uppercase">
              {{ t('pages.manage.bucket.fileInfoDialog.general') }}
            </h4>
          </div>
          <dl class="m-0 divide-y divide-border-secondary">
            <div
              v-for="entry in fileInfo.general"
              :key="entry.id"
              class="group/row grid grid-cols-[minmax(120px,160px)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-2.5 transition-colors duration-fast hover:bg-accent/5 max-sm:grid-cols-[minmax(0,1fr)_auto]"
            >
              <dt class="min-w-0 pt-0.5 text-xs font-medium wrap-anywhere text-secondary max-sm:col-span-2">
                {{ resolveLabel(entry) }}
              </dt>
              <dd class="m-0 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <pre
                  class="m-0 text-[13px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-main tabular-nums"
                  :class="entry.mono ? 'font-mono' : 'font-sans'"
                  >{{ entry.value }}</pre>
                <span v-if="entry.secondary" class="font-mono text-xs text-tertiary tabular-nums">
                  ({{ entry.secondary }})
                </span>
              </dd>
              <button
                v-tooltip="isCopied(entry.id) ? t('pages.manage.bucket.fileInfoDialog.copied') : t('common.copy')"
                type="button"
                :class="[rowIconButtonClass, isCopied(entry.id) ? 'bg-success/15! text-success! opacity-100!' : '']"
                :aria-label="`${t('common.copy')}: ${resolveLabel(entry)}`"
                @click="copyField(entry.id, entry.copyValue)"
              >
                <CheckIcon v-if="isCopied(entry.id)" :size="14" aria-hidden="true" />
                <CopyIcon v-else :size="14" aria-hidden="true" />
              </button>
            </div>
          </dl>
        </section>

        <!-- Additional Provider Metadata Section -->
        <section
          v-if="fileInfo.extra.length > 0"
          class="overflow-hidden rounded-xl border border-border-secondary bg-bg-secondary"
        >
          <button
            type="button"
            class="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors duration-fast hover:bg-accent/5 focus-visible:focus-ring"
            :aria-expanded="showExtraMetadata"
            @click="showExtraMetadata = !showExtraMetadata"
          >
            <span class="flex items-center gap-2">
              <DatabaseIcon :size="14" class="shrink-0 text-accent" aria-hidden="true" />
              <span class="text-xs font-semibold tracking-wide text-secondary uppercase">
                {{ t('pages.manage.bucket.fileInfoDialog.moreMetadata') }}
              </span>
              <span
                class="rounded-full bg-bg-tertiary px-2 py-0.5 text-[11px] font-semibold text-secondary tabular-nums"
              >
                {{ fileInfo.extra.length }}
              </span>
            </span>
            <ChevronDownIcon
              :size="15"
              class="shrink-0 text-secondary transition-transform duration-fast ease-apple"
              :class="{ 'rotate-180': showExtraMetadata }"
              aria-hidden="true"
            />
          </button>

          <div v-if="showExtraMetadata" class="border-t border-border-secondary">
            <div v-if="fileInfo.extra.length > 6" class="border-b border-border-secondary px-3 py-2">
              <div class="relative flex items-center">
                <SearchIcon :size="14" class="pointer-events-none absolute left-2.5 text-tertiary" aria-hidden="true" />
                <input
                  v-model="extraFilter"
                  type="search"
                  class="h-[30px] w-full rounded-lg border border-border bg-bg-tertiary pr-7 pl-8 text-xs text-main transition-all duration-fast ease-apple placeholder:text-tertiary focus:border-accent focus:outline-none focus-visible:focus-ring [&::-webkit-search-cancel-button]:hidden"
                  :placeholder="t('pages.manage.bucket.fileInfoDialog.filterPlaceholder')"
                  :aria-label="t('pages.manage.bucket.fileInfoDialog.filterPlaceholder')"
                />
                <button
                  v-if="extraFilter"
                  type="button"
                  class="absolute right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-secondary hover:bg-accent/10 hover:text-main focus-visible:focus-ring"
                  :aria-label="t('common.clear')"
                  @click="extraFilter = ''"
                >
                  <XIcon :size="12" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p v-if="filteredExtra.length === 0" class="m-0 px-4 py-6 text-center text-xs text-secondary" role="status">
              {{ t('pages.manage.bucket.fileInfoDialog.noMatchingMetadata') }}
            </p>

            <dl v-else class="m-0 divide-y divide-border-secondary">
              <div
                v-for="entry in filteredExtra"
                :key="entry.id"
                class="group/row grid grid-cols-[minmax(120px,160px)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-2.5 transition-colors duration-fast hover:bg-accent/5 max-sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <dt class="min-w-0 pt-0.5 text-xs font-medium wrap-anywhere text-secondary max-sm:col-span-2">
                  {{ resolveLabel(entry) }}
                  <span
                    v-if="resolveLabel(entry) !== entry.rawKey"
                    class="mt-0.5 block font-mono text-[11px] font-normal text-tertiary"
                  >
                    {{ entry.rawKey }}
                  </span>
                </dt>
                <dd class="m-0 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <pre
                    class="m-0 text-[13px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-main tabular-nums"
                    :class="entry.mono ? 'font-mono' : 'font-sans'"
                    >{{ entry.value }}</pre>
                  <span v-if="entry.secondary" class="font-mono text-xs text-tertiary tabular-nums">
                    ({{ entry.secondary }})
                  </span>
                </dd>
                <div class="flex shrink-0 items-center gap-1">
                  <button
                    v-if="entry.openableUrl"
                    v-tooltip="t('pages.manage.bucket.fileInfoDialog.openInBrowser')"
                    type="button"
                    :class="rowIconButtonClass"
                    :aria-label="`${t('pages.manage.bucket.fileInfoDialog.openInBrowser')}: ${resolveLabel(entry)}`"
                    @click="openExternalUrl(entry.openableUrl)"
                  >
                    <ExternalLinkIcon :size="14" aria-hidden="true" />
                  </button>
                  <button
                    v-tooltip="isCopied(entry.id) ? t('pages.manage.bucket.fileInfoDialog.copied') : t('common.copy')"
                    type="button"
                    :class="[rowIconButtonClass, isCopied(entry.id) ? 'bg-success/15! text-success! opacity-100!' : '']"
                    :aria-label="`${t('common.copy')}: ${resolveLabel(entry)}`"
                    @click="copyField(entry.id, entry.copyValue)"
                  >
                    <CheckIcon v-if="isCopied(entry.id)" :size="14" aria-hidden="true" />
                    <CopyIcon v-else :size="14" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </dl>
          </div>
        </section>
      </div>

      <!-- Raw JSON Tab -->
      <div v-else role="tabpanel" class="p-5">
        <div class="overflow-hidden rounded-xl border border-border-secondary bg-bg-secondary">
          <div class="flex items-center justify-between gap-2 border-b border-border-secondary px-4 py-2">
            <span class="text-xs font-medium text-secondary tabular-nums">
              {{ t('pages.manage.bucket.fileInfoDialog.fieldCount', { num: rawFieldCount }) }}
            </span>
            <button
              type="button"
              class="flex h-[26px] cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-secondary transition-colors duration-fast hover:bg-accent/15 hover:text-accent focus-visible:focus-ring"
              :class="isCopied('json-inline') ? 'text-success!' : ''"
              @click="copyField('json-inline', formattedJson)"
            >
              <CheckIcon v-if="isCopied('json-inline')" :size="13" aria-hidden="true" />
              <CopyIcon v-else :size="13" aria-hidden="true" />
              {{ isCopied('json-inline') ? t('pages.manage.bucket.fileInfoDialog.copied') : t('common.copy') }}
            </button>
          </div>
          <pre
            class="m-0 overflow-x-auto p-4 font-mono text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap select-text"
          ><code><span v-for="(token, index) in jsonTokens" :key="index" :class="jsonTokenClass(token.type)">{{ token.text }}</span></code></pre>
        </div>
      </div>
    </div>

    <template #footer>
      <CustomButton
        type="secondary"
        :icon="isCopied('json-footer') ? CheckIcon : BracesIcon"
        :text="
          isCopied('json-footer')
            ? t('pages.manage.bucket.fileInfoDialog.copied')
            : t('pages.manage.bucket.copyFileInfoInJson')
        "
        class="mr-auto"
        @click="copyField('json-footer', formattedJson)"
      />
      <CustomButton type="secondary" :text="t('common.close')" @click="isShowFileInfo = false" />
    </template>
  </CustomModal>
</template>

<script setup lang="ts">
import { DialogDescription, DialogTitle } from '@headlessui/vue'
import {
  BracesIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DatabaseIcon,
  DownloadIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileIcon,
  FolderIcon,
  HardDriveIcon,
  InfoIcon,
  LayersIcon,
  LayoutListIcon,
  Link2Icon,
  Maximize2Icon,
  SearchIcon,
  XIcon,
} from '@lucide/vue'
import { type Component, computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import ImageLocal from '@/components/ImageLocal.vue'
import ImagePreSign from '@/components/ImagePreSign.vue'
import ImageWebdav from '@/components/ImageWebdav.vue'
import useMessage from '@/composables/useMessage'
import ToolbarMenu, { type ToolbarMenuOption } from '@/manage/components/ToolbarMenu.vue'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketFile } from '@/manage/types/bucket'
import { extractFileInfo, type FileInfoEntry, isHttpUrl, type JsonToken, tokenizeJson } from '@/manage/utils/fileInfo'
import { getFileIconPath } from '@/manage/utils/filePresentation'
import { getBucketPreviewKind, getPreviewReferrerPolicy, usesSignedObjectUrl } from '@/manage/utils/filePreview'
import { preSignedUrlFormat } from '@/manage/utils/linkFormat'
import { ThumbnailCache } from '@/manage/utils/thumbnailCache'
import { appendThumbnailSuffix } from '@/manage/utils/thumbnailUrl'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import { getProviderCapabilities } from '#/providerCapabilities'

const isShowFileInfo = defineModel<boolean>('visible', { required: true })

const {
  currentShowedFileInfo,
  configMap = undefined,
  copyMenuOptions = [],
  getS3Config = undefined,
  getWebdavConfig = undefined,
  getPreSignedUrl = undefined,
  enableActions = false,
} = defineProps<{
  currentShowedFileInfo: Record<string, any>
  configMap?: Record<string, any>
  copyMenuOptions?: ToolbarMenuOption[]
  getS3Config?: (item: BucketFile) => Record<string, any>
  getWebdavConfig?: () => Record<string, any>
  getPreSignedUrl?: (item: BucketFile) => Promise<string>
  enableActions?: boolean
}>()

const emit = defineEmits<{
  copy: [text: string]
  'copy-link': [item: BucketFile, format: string]
  'copy-pre-signed-url': [item: BucketFile]
  preview: [item: BucketFile]
  download: [items: BucketFile[]]
  'download-folder': [item: BucketFile]
}>()

const { t, te } = useI18n()
const message = useMessage()
const manageStore = useManageStore()

const activeTab = ref<'details' | 'json'>('details')
const showExtraMetadata = ref(true)
const extraFilter = ref('')
const copiedId = ref<string | null>(null)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const makeWebdavCache = () => new ThumbnailCache<Blob>(16 * 1024 * 1024, blob => blob.size)
const makeSignedCache = () => new ThumbnailCache<string>(64, () => 1)
const webdavThumbnails = shallowRef(makeWebdavCache())
const signedThumbnails = shallowRef(makeSignedCache())

const accountScope = computed(() =>
  configMap?.alias ? JSON.stringify([configMap.alias, manageStore.config.picBed[configMap.alias]]) : '',
)

watch(accountScope, () => {
  webdavThumbnails.value = makeWebdavCache()
  signedThumbnails.value = makeSignedCache()
})

const currentPicBedName = computed<string>(() =>
  configMap?.alias ? (manageStore.config.picBed[configMap.alias]?.picBedName ?? '') : '',
)
const capabilities = computed(() => getProviderCapabilities(currentPicBedName.value))
const isShowThumbnail = computed(() => manageStore.config.settings.isShowThumbnail ?? false)
const thumbnailSuffix = computed(() => manageStore.config.settings.thumbnailSuffix ?? '')
const useSignedUrl = computed(() =>
  usesSignedObjectUrl(
    currentPicBedName.value,
    !!manageStore.config.settings.isUsePreSignedUrl,
    configMap?.bucketConfig?.private,
  ),
)

const fileInfo = computed(() =>
  extractFileInfo(currentShowedFileInfo, {
    inferMimeType: name => window.node?.mime?.lookup(name) || undefined,
  }),
)

const displayTitle = computed(
  () => fileInfo.value.fileName || fileInfo.value.objectKey || t('pages.manage.bucket.fileInfo'),
)

const fileIconSrc = computed(() => `./assets/icons/${getFileIconPath(fileInfo.value.fileName)}`)

const canPreview = computed(
  () => enableActions && !fileInfo.value.isDir && Boolean(getBucketPreviewKind(currentShowedFileInfo)),
)

const showDownloadAction = computed(() => enableActions && Boolean(fileInfo.value.objectKey || fileInfo.value.fileName))

const thumbnailMode = computed<'presign' | 'public' | 'webdav' | 'local' | 'icon'>(() => {
  if (fileInfo.value.isDir || !isShowThumbnail.value || !currentShowedFileInfo.isImage || !configMap) return 'icon'
  const strategy = capabilities.value.thumbnailStrategy
  if (useSignedUrl.value) return 'presign'
  if (strategy === 'public' || strategy === 's3') return currentShowedFileInfo.url ? 'public' : 'icon'
  if (strategy === 'webdav') return 'webdav'
  if (strategy === 'local') return 'local'
  return 'icon'
})

const facts = computed(() => {
  const list: { id: string; icon: Component; value: string; tooltip?: string }[] = []
  if (fileInfo.value.formattedSize) {
    list.push({
      id: 'size',
      icon: HardDriveIcon,
      value: fileInfo.value.formattedSize,
      tooltip: fileInfo.value.sizeBytes ? fileInfo.value.exactBytes : undefined,
    })
  }
  if (fileInfo.value.dimensions) {
    list.push({
      id: 'dimensions',
      icon: Maximize2Icon,
      value: `${fileInfo.value.dimensions.width} × ${fileInfo.value.dimensions.height}`,
    })
  }
  if (fileInfo.value.timestamp) {
    list.push({
      id: 'time',
      icon: CalendarIcon,
      value: fileInfo.value.timestamp.value,
      tooltip: resolveLabel(fileInfo.value.timestamp),
    })
  }
  if (fileInfo.value.storageClass) {
    list.push({
      id: 'storageClass',
      icon: LayersIcon,
      value: fileInfo.value.storageClass,
    })
  }
  return list
})

const filteredExtra = computed(() => {
  const query = extraFilter.value.trim().toLowerCase()
  if (!query) return fileInfo.value.extra
  return fileInfo.value.extra.filter(entry => {
    const label = resolveLabel(entry).toLowerCase()
    return (
      label.includes(query) || entry.rawKey.toLowerCase().includes(query) || entry.value.toLowerCase().includes(query)
    )
  })
})

const rawFieldCount = computed(() => Object.keys(currentShowedFileInfo ?? {}).length)

const formattedJson = computed(() => JSON.stringify(currentShowedFileInfo ?? {}, null, 2))

const jsonTokens = computed(() => tokenizeJson(formattedJson.value))

watch(
  [isShowFileInfo, () => currentShowedFileInfo],
  ([visible]) => {
    if (!visible) return
    activeTab.value = 'details'
    extraFilter.value = ''
    showExtraMetadata.value = fileInfo.value.extra.length <= 6
    copiedId.value = null
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})

const actionButtonClass =
  'flex h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg-secondary px-2.5 text-sm font-medium whitespace-nowrap text-main transition-all duration-fast ease-apple hover:border-accent hover:bg-accent/10 focus-visible:focus-ring'

const rowIconButtonClass =
  'flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-md text-tertiary opacity-65 transition-all duration-fast ease-apple group-hover/row:opacity-100 hover:bg-accent/15 hover:text-accent focus-visible:opacity-100 focus-visible:focus-ring'

function tabButtonClass(active: boolean) {
  return [
    'flex h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all duration-fast ease-apple focus-visible:focus-ring',
    active ? 'bg-accent text-white shadow-sm' : 'text-secondary hover:bg-accent/10 hover:text-main',
  ]
}

function jsonTokenClass(type: JsonToken['type']) {
  switch (type) {
    case 'key':
      return 'text-accent'
    case 'string':
      return 'text-success'
    case 'number':
      return 'text-warning'
    case 'boolean':
    case 'null':
      return 'text-danger'
    default:
      return 'text-secondary'
  }
}

function resolveLabel(entry: FileInfoEntry): string {
  const i18nKey = `pages.manage.bucket.metadata.${entry.labelKey}`
  return te(i18nKey) ? t(i18nKey) : entry.rawKey
}

function isCopied(id: string): boolean {
  return copiedId.value === id
}

function copyField(id: string, text: string) {
  emit('copy', text)
  copiedId.value = id
  if (copiedTimer) clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => {
    if (copiedId.value === id) copiedId.value = null
  }, 1500)
}

function handleCopyFormat(format: string) {
  const item = currentShowedFileInfo as BucketFile
  if (format === preSignedUrlFormat) emit('copy-pre-signed-url', item)
  else emit('copy-link', item, format)
}

function handleDownload() {
  const item = currentShowedFileInfo as BucketFile
  if (item.isDir) emit('download-folder', item)
  else emit('download', [item])
}

async function openExternalUrl(url: string) {
  try {
    const target =
      useSignedUrl.value && !fileInfo.value.isDir && url === fileInfo.value.primaryBrowserUrl
        ? await getPreSignedUrl?.(currentShowedFileInfo as BucketFile)
        : url
    if (!target || !isHttpUrl(target)) throw new Error('Invalid browser URL')
    rendererIpc.sendRPC(IRPCActionType.OPEN_URL, target)
  } catch {
    message.error(t('pages.manage.bucket.loadingFailed'))
  }
}

function getThumbnailUrl(url: string) {
  return appendThumbnailSuffix(url, thumbnailSuffix.value)
}

function fallbackToFileIcon(event: Event) {
  const image = event.currentTarget as HTMLImageElement
  if (image.getAttribute('src') !== fileIconSrc.value) {
    image.src = fileIconSrc.value
    image.classList.remove('h-full', 'w-full', 'object-cover')
    image.classList.add('h-8', 'w-8', 'object-contain')
  }
}
</script>
