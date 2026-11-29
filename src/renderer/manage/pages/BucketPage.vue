<template>
  <div ref="bucketPage" class="relative flex h-full w-full min-w-0 flex-col" @scroll="handleBucketContainerScroll">
    <!-- Location: breadcrumb + domain / branch -->
    <div class="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-secondary px-4 py-2.5">
      <BucketBreadcrumb
        :segments="breadcrumbs"
        :label="t('pages.manage.bucket.location')"
        :root-label="configMap.bucketName || t('pages.manage.bucket.rootFolder')"
        :root-title="configMap.bucketName"
        @navigate="handleBreadcrumbClick"
      />

      <div
        v-if="domainControl !== 'none'"
        class="flex max-w-[50%] min-w-0 items-center gap-2 max-md:max-w-full"
        :title="currentPicBedName === 'github' ? undefined : t('pages.manage.bucket.domain')"
      >
        <GitBranchIcon
          v-if="currentPicBedName === 'github'"
          :size="15"
          class="shrink-0 text-tertiary"
          aria-hidden="true"
        />
        <GlobeIcon v-else :size="15" class="shrink-0 text-tertiary" aria-hidden="true" />
        <div v-if="domainControl === 'select'" class="min-w-[160px]">
          <SingleSelect
            v-model="currentCustomDomain"
            title=""
            tight
            :key-list="customDomainList.map(item => item.value)"
            :fronticon="false"
            :aria-label="t('pages.manage.bucket.selectCustomDomain')"
            @change="handleChangeCustomUrlInput"
          />
        </div>
        <input
          v-else-if="domainControl === 'input'"
          v-model="currentCustomDomain"
          type="text"
          class="h-[32px] w-[240px] min-w-0 rounded-lg border border-border bg-bg-secondary px-3 font-mono text-xs text-main transition-all duration-fast ease-apple placeholder:font-sans placeholder:text-secondary focus:border-accent focus:outline-none focus-visible:focus-ring"
          :placeholder="t('pages.manage.bucket.inputCustomDomain')"
          :aria-label="t('pages.manage.bucket.inputCustomDomain')"
          @blur="handleChangeCustomUrlInput"
          @keydown.enter="($event.target as HTMLInputElement).blur()"
        />
        <button
          v-else
          v-tooltip="t('common.copy')"
          type="button"
          class="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs text-secondary transition-colors duration-fast hover:bg-accent/10 hover:text-accent focus-visible:focus-ring"
          @click="copyToClipboard(currentCustomDomain)"
        >
          <span class="truncate">{{ currentCustomDomain }}</span>
          <CopyIcon :size="13" class="shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="flex shrink-0 flex-wrap items-center gap-2 border-b border-border-secondary px-4 py-2.5">
      <div class="relative flex max-w-[320px] min-w-[160px] flex-1 items-center">
        <SearchIcon :size="16" class="pointer-events-none absolute left-3 text-secondary" aria-hidden="true" />
        <input
          ref="searchInput"
          v-model="searchText"
          type="search"
          class="h-[32px] w-full rounded-lg border border-border bg-bg-secondary pr-8 pl-9 text-sm text-main transition-all duration-fast ease-apple placeholder:text-secondary focus:border-accent focus:outline-none focus-visible:focus-ring [&::-webkit-search-cancel-button]:hidden"
          :placeholder="
            t(paging ? 'pages.manage.bucket.searchPagePlaceholder' : 'pages.manage.bucket.searchPlaceholder')
          "
          :aria-label="
            t(paging ? 'pages.manage.bucket.searchPagePlaceholder' : 'pages.manage.bucket.searchPlaceholder')
          "
        />
        <button
          v-if="searchText"
          type="button"
          class="absolute right-2 flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-full text-secondary hover:bg-accent/10 hover:text-main focus-visible:focus-ring"
          :aria-label="t('common.clear')"
          @click="searchText = ''"
        >
          <XIcon :size="14" aria-hidden="true" />
        </button>
      </div>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <CustomButton
          :icon="UploadIcon"
          :text="t('pages.manage.bucket.upload')"
          class="h-[32px] px-3! py-0!"
          @click="showUploadDialog"
        >
          <template #extra
            ><span v-if="uploadBadge" :class="badgeClass">{{ uploadBadge }}</span></template
          >
        </CustomButton>
        <div :class="toolGroupClass">
          <button
            v-tooltip="t('pages.manage.bucket.uploadFromUrl')"
            type="button"
            :class="toolButtonClass"
            :aria-label="t('pages.manage.bucket.uploadFromUrl')"
            @click="showUrlDialog"
          >
            <LinkIcon :size="16" aria-hidden="true" />
          </button>
          <button
            v-if="isShowCreateNewFolder"
            v-tooltip="t('pages.manage.bucket.createFolder')"
            type="button"
            :class="toolButtonClass"
            :aria-label="t('pages.manage.bucket.createFolder')"
            @click="handleCreateFolder"
          >
            <FolderPlusIcon :size="16" aria-hidden="true" />
          </button>
          <button
            v-if="isShowRenameFileIcon"
            v-tooltip="renameButtonLabel"
            type="button"
            :class="toolButtonClass"
            :aria-label="renameButtonLabel"
            @click="handleBatchRenameFile"
          >
            <PencilLineIcon :size="16" aria-hidden="true" />
          </button>
        </div>
        <div :class="toolGroupClass">
          <button
            v-tooltip="t('pages.manage.bucket.downloadPage')"
            type="button"
            :class="toolButtonClass"
            :aria-label="[t('pages.manage.bucket.downloadPage'), downloadBadge].filter(Boolean).join(' ')"
            @click="showDownloadDialog"
          >
            <ArrowDownToLineIcon :size="16" aria-hidden="true" />
            <span v-if="downloadBadge" :class="badgeClass">{{ downloadBadge }}</span>
          </button>
          <button
            v-tooltip="t('pages.manage.bucket.forceRefreshFileList')"
            type="button"
            :class="toolButtonClass"
            class="text-danger/80!"
            :disabled="isLoadingData"
            :aria-label="t('pages.manage.bucket.forceRefreshFileList')"
            @click="forceRefreshFileList"
          >
            <RefreshCwIcon
              :size="16"
              :class="{ 'animate-spin motion-reduce:animate-none': isLoadingData }"
              aria-hidden="true"
            />
          </button>
        </div>
        <label
          v-if="layoutStyle === 'grid'"
          v-tooltip="t('pages.manage.bucket.gridColumns')"
          class="flex h-[32px] items-center gap-2 rounded-lg border border-border-secondary px-2.5"
        >
          <LayoutGridIcon :size="14" class="text-secondary" aria-hidden="true" />
          <input
            v-model.number="gridColumns"
            type="range"
            :min="GRID_COLUMNS_MIN"
            :max="GRID_COLUMNS_MAX"
            step="1"
            class="h-[4px] w-[72px] cursor-pointer appearance-none rounded-[2px] bg-(--color-background-tertiary) outline-none focus-visible:focus-ring [&::-webkit-slider-thumb]:h-[14px] [&::-webkit-slider-thumb]:w-[14px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:duration-200 hover:[&::-webkit-slider-thumb]:scale-110"
            :aria-label="t('pages.manage.bucket.gridColumns')"
          />
          <span class="w-[1.25rem] text-center text-xs font-semibold text-secondary tabular-nums">
            {{ gridColumns }}
          </span>
        </label>
        <div :class="toolGroupClass" role="group" :aria-label="t('common.fileTable.view')">
          <button
            v-tooltip="t('common.fileTable.grid')"
            type="button"
            :class="toolButtonClass"
            :aria-pressed="layoutStyle === 'grid'"
            :aria-label="t('common.fileTable.grid')"
            @click="layoutStyle = 'grid'"
          >
            <GridIcon :size="16" aria-hidden="true" />
          </button>
          <button
            v-tooltip="t('common.fileTable.table')"
            type="button"
            :class="toolButtonClass"
            :aria-pressed="layoutStyle === 'table'"
            :aria-label="t('common.fileTable.table')"
            @click="layoutStyle = 'table'"
          >
            <ListIcon :size="16" aria-hidden="true" />
          </button>
          <template v-if="layoutStyle === 'table'">
            <span class="mx-0.5 h-[16px] w-px bg-border-secondary" aria-hidden="true" />
            <button
              v-for="density in ['compact', 'comfortable'] as const"
              :key="density"
              v-tooltip="`${t('common.fileTable.density')}: ${t(`common.fileTable.${density}`)}`"
              type="button"
              :class="toolButtonClass"
              :aria-pressed="tableDensity === density"
              :aria-label="`${t('common.fileTable.density')}: ${t(`common.fileTable.${density}`)}`"
              @click="tableDensity = density"
            >
              <Rows4Icon v-if="density === 'compact'" :size="16" aria-hidden="true" />
              <Rows3Icon v-else :size="16" aria-hidden="true" />
            </button>
          </template>
        </div>
        <div :class="toolGroupClass">
          <button
            v-tooltip="
              isContentFullscreen ? t('pages.manage.bucket.exitFullScreen') : t('pages.manage.bucket.enterFullScreen')
            "
            type="button"
            :class="toolButtonClass"
            :aria-pressed="isContentFullscreen"
            :aria-label="
              isContentFullscreen ? t('pages.manage.bucket.exitFullScreen') : t('pages.manage.bucket.enterFullScreen')
            "
            @click="toggleContentFullscreen"
          >
            <ShrinkIcon v-if="isContentFullscreen" :size="16" aria-hidden="true" />
            <ExpandIcon v-else :size="16" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>

    <!-- Selection bar -->
    <div
      class="flex min-h-[48px] shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border-secondary px-4 py-2 transition-colors duration-fast ease-apple"
      :class="selectedItems.length ? 'bg-accent/10' : ''"
    >
      <label class="flex cursor-pointer items-center gap-2.5 text-sm select-none">
        <input
          type="checkbox"
          class="h-[16px] w-[16px] cursor-pointer accent-accent focus-visible:focus-ring disabled:cursor-not-allowed"
          :checked="isAllSelected"
          :indeterminate="selectedItems.length > 0 && !isAllSelected"
          :disabled="!filterList.length"
          :aria-label="t('pages.manage.bucket.selectAll')"
          @change="handleCheckAllChange"
        />
        <span v-if="selectedItems.length" class="font-semibold text-main tabular-nums" aria-live="polite">
          {{ t('pages.manage.bucket.selectedCount', { num: selectedItems.length }) }}
        </span>
        <span v-else class="text-secondary">{{ t('pages.manage.bucket.selectAll') }}</span>
      </label>
      <template v-if="selectedItems.length">
        <button type="button" :class="linkButtonClass" @click="handleReverseCheck">
          {{ t('pages.manage.bucket.reverseSelect') }}
        </button>
        <button type="button" :class="linkButtonClass" @click="handleCancelCheck">
          {{ t('pages.manage.bucket.clearSelection') }}
        </button>
      </template>
      <span v-else class="text-xs text-secondary tabular-nums">
        {{
          calculateAllFileSize === '0'
            ? t('pages.manage.bucket.itemCount', { num: currentPageFilesInfo.length })
            : t('pages.manage.bucket.summary', { num: currentPageFilesInfo.length, size: calculateAllFileSize })
        }}
        <template v-if="searchText"> · {{ t('pages.manage.bucket.matched', { num: filterList.length }) }}</template>
      </span>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <template v-if="selectedItems.length">
          <ToolbarMenu
            :options="copyMenuOptions"
            :label="t('pages.manage.bucket.copyLinks')"
            @select="handleBatchCopyLink($event as CopyFormat)"
          >
            <ClipboardIcon :size="15" aria-hidden="true" />
            {{ t('pages.manage.bucket.copyLinks') }}
          </ToolbarMenu>
          <button
            v-tooltip="t('pages.manage.bucket.copyFileInfoInJson')"
            type="button"
            :class="[toolGroupClass, toolButtonClass, 'w-[32px]']"
            :aria-label="t('pages.manage.bucket.copyFileIno')"
            @click="handleBatchCopyInfo"
          >
            <InfoIcon :size="16" aria-hidden="true" />
          </button>
          <CustomButton
            type="secondary"
            :icon="DownloadIcon"
            :text="t('pages.manage.bucket.downloadBtn', { num: selectedFileCount })"
            :disabled="selectedFileCount === 0"
            class="h-[32px] px-3! py-0!"
            @click="handleBatchDownload"
          />
          <CustomButton
            type="danger"
            :icon="Trash2Icon"
            :text="t('pages.manage.bucket.removeBtn', { num: selectedItems.length })"
            :disabled="isDeleting || isLoadingData"
            class="h-[32px] px-3! py-0!"
            @click="handleBatchDeleteInfo"
          />
          <span class="mx-0.5 h-[20px] w-px bg-border-secondary max-sm:hidden" aria-hidden="true" />
        </template>
        <ToolbarMenu
          :options="sortMenuOptions"
          :label="t('pages.manage.bucket.sort.title')"
          :tips="t('pages.manage.bucket.sort.title')"
          @select="sortFile($event as any)"
        >
          <ArrowUpDownIcon :size="15" class="text-secondary" aria-hidden="true" />
          {{ t(`pages.manage.bucket.sort.${currentSortType}`) }}
          <template v-if="!['check', 'init'].includes(currentSortType)">
            <ArrowUpIcon v-if="sortAscending" :size="14" class="text-accent" aria-hidden="true" />
            <ArrowDownIcon v-else :size="14" class="text-accent" aria-hidden="true" />
          </template>
        </ToolbarMenu>
      </div>
    </div>

    <!-- Deletion failures -->
    <div
      v-if="activeDeletionState.failed.length"
      class="mx-4 mt-3 shrink-0 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-main"
      role="status"
    >
      <div class="flex items-center justify-between gap-3">
        <span class="flex items-center gap-2 font-semibold">
          <TriangleAlertIcon :size="16" class="shrink-0 text-warning" aria-hidden="true" />
          {{ t('pages.manage.bucket.deleteFailedDetails', { num: activeDeletionState.failed.length }) }}
        </span>
        <CustomButton
          type="secondary"
          :icon="RotateCcwIcon"
          :disabled="isDeleting || isLoadingData"
          :text="t('pages.manage.bucket.retryFailedOnly')"
          class="h-[30px] px-3! py-0!"
          @click="retryFailedDeletions"
        />
      </div>
      <ul class="m-0 mt-2 max-h-36 list-none overflow-auto p-0 font-mono text-xs text-secondary">
        <li v-for="failure in activeDeletionState.failed" :key="`${failure.isDir}:${failure.key}`" class="break-all">
          {{ failure.key }}: {{ failure.error }}
        </li>
      </ul>
    </div>

    <div
      class="relative flex min-h-[240px] min-w-0 flex-1 flex-col"
      @dragenter="onAreaDrag"
      @dragover="onAreaDrag"
      @dragleave="onAreaDragLeave"
      @drop="onAreaDrop"
    >
      <div
        v-if="draggingFiles"
        class="pointer-events-none absolute inset-2 z-20 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-accent bg-bg-secondary/95 text-accent"
      >
        <UploadIcon :size="32" />
        {{ t('pages.manage.bucket.dropToStage') }}
      </div>
      <BucketFileList
        ref="virtualScrollerRef"
        :config-map="configMap"
        :filter-list="filterList"
        :selected-keys="selectedKeys"
        :has-selection="selectedItems.length > 0"
        :table-columns="tableColumns"
        :table-density="tableDensity"
        :layout-style="layoutStyle"
        :grid-columns="gridColumns"
        :is-loading-data="isLoadingData"
        :is-deleting="isDeleting"
        :current-sort-type="currentSortType"
        :sort-ascending="sortAscending"
        :searching="!!searchText"
        :get-s3-config="handleGetS3Config"
        :get-webdav-config="handleGetWebdavConfig"
        :get-pre-signed-url="getPreSignedUrl"
        @select="setItemSelected"
        @select-all="setAllSelected"
        @sort="sortFile"
        @open="handleClickFile"
        @rename="handleRenameFile"
        @download-folder="handleFolderBatchDownload"
        @download="downloadFiles"
        @info="handleShowFileInfo"
        @delete="handleDeleteFile"
        @copy-link="copyLink"
        @copy-text="copyToClipboard"
        @upload="showUploadDialog"
      />

      <!-- Keep background notices inside the file area, above the pagination footer. -->
      <div class="pointer-events-none absolute right-4 bottom-4 left-4 z-10 flex flex-col items-end gap-2">
        <TransitionGroup
          enter-active-class="transition-all duration-200 ease-apple"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition-all duration-150 ease-apple"
          leave-to-class="translate-y-2 opacity-0"
        >
          <div
            v-for="toast in loadingToasts"
            :key="toast.key"
            class="pointer-events-auto flex w-full max-w-[360px] items-center gap-3 rounded-xl border border-border-secondary bg-bg-secondary py-2 pr-2 pl-4 shadow-lg"
            role="status"
          >
            <LoaderCircleIcon :size="18" class="shrink-0 animate-spin text-accent motion-reduce:animate-none" />
            <span class="min-w-0 flex-1 text-sm font-medium wrap-break-word text-main">{{ toast.text }}</span>
            <button
              v-tooltip="t('common.cancel')"
              type="button"
              class="flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-md text-secondary transition-colors duration-fast hover:bg-danger/10 hover:text-danger focus-visible:focus-ring"
              :aria-label="t('common.cancel')"
              @click="toast.cancel"
            >
              <XIcon :size="16" aria-hidden="true" />
            </button>
          </div>
        </TransitionGroup>
      </div>
    </div>

    <BucketPagination
      v-if="paging"
      :current-page-number="currentPageNumber"
      :available-page-count="availablePageCount"
      :last-page-number="lastPageNumber"
      :all-pages-loaded="allPagesLoaded"
      :total-item-count="totalItemCount"
      :loading-page="loadingPage"
      :finding-newest="isFindingNewest"
      :scanned-item-count="scannedItemCount"
      :loading="isLoadingData || isShowLoadingPage"
      :disabled="isDeleting"
      @change="changePage"
      @last="goToLastPage"
      @newest="showNewestFiles"
      @cancel="cancelLoading"
    />

    <!-- URL Upload Dialog -->
    <CustomModal
      v-model:visible="dialogVisible"
      :title="t('pages.manage.bucket.urlUploadTitle')"
      :description="currentLocationLabel"
      width="560px"
      height="auto"
    >
      <div class="p-5">
        <textarea
          v-model="urlToUpload"
          :disabled="isImportingUrls"
          rows="6"
          class="w-full resize-y rounded-lg border border-border bg-bg-secondary p-3 font-mono text-xs leading-relaxed text-main transition-all duration-fast ease-apple placeholder:text-secondary focus:border-accent focus:outline-none focus-visible:focus-ring"
          :aria-label="t('pages.manage.bucket.urlUploadTitle')"
          placeholder="https://example.com/image-1.png&#10;https://example.com/image-2.png"
        />
        <div
          v-if="urlImportFailures.length"
          role="alert"
          class="mt-3 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-main"
        >
          <p class="m-0 font-medium">
            {{ t('pages.manage.bucket.urlImportFailedMsg', { num: urlImportFailures.length }) }}
          </p>
          <ul class="m-0 mt-2 max-h-44 list-none space-y-2 overflow-y-auto p-0">
            <li v-for="(failure, index) in urlImportFailures" :key="index">
              <p class="m-0 font-mono text-xs wrap-anywhere">{{ failure.url }}</p>
              <p class="m-0 mt-0.5 text-xs text-danger">{{ urlImportFailureMessage(failure) }}</p>
            </li>
          </ul>
        </div>
      </div>

      <template #footer>
        <CustomButton type="secondary" :text="t('common.cancel')" @click="dialogVisible = false" />
        <CustomButton
          :icon="UploadIcon"
          :loading="isImportingUrls"
          :disabled="!urlToUpload.trim() || isImportingUrls"
          :text="urlImportFailures.length ? t('common.bulk.retry') : t('pages.manage.bucket.upload')"
          @click="handleUploadFromUrl"
        />
      </template>
    </CustomModal>

    <!-- Image Preview -->
    <BucketPreviewDialogs
      :file-preview="filePreview"
      :file-name="previewFileName"
      @error="handlePreviewError"
      @copy="copyToClipboard"
    />

    <!-- File Info Dialog -->
    <BucketFileInfoDialog
      v-model:visible="isShowFileInfo"
      :current-showed-file-info="currentShowedFileInfo"
      @copy="copyToClipboard"
    />

    <BucketSingleRenameDialog ref="singleRename" />

    <!-- Batch Rename Dialog -->
    <BucketRenameDialog
      ref="renameDialog"
      :config-map="configMap"
      :provider="currentPicBedName"
      :selected-items="selectedItems"
      :current-page-files-info="currentPageFilesInfo"
      :cache-scope="cacheScope"
    />

    <!-- Upload Drawer -->
    <BucketUploadPanel
      ref="uploadPanel"
      v-model:visible="isShowUploadPanel"
      v-model:keep-directory="isUploadKeepDirStructure"
      :destination="currentLocationLabel"
      :tasks="uploadTaskList"
      :failed="uploadTasks.failed.value"
      :enqueue-files="uploadFiles"
      @refresh="uploadTasks.refresh"
      @copy="handleCopyUploadingTaskInfo"
      @clear-finished="handleDeleteUploadedTask"
      @clear-all="handleDeleteAllUploadedTask"
      @cancel-task="cancelUploadTask"
      @update:keep-directory="handleUploadKeepDirChange"
    />

    <!-- Download Drawer -->
    <BucketDownloadPanel
      v-model:visible="isShowDownloadPanel"
      :tasks="downloadTaskList"
      :failed="downloadTasks.failed.value"
      :retrying="retryingDownloads"
      @refresh="downloadTasks.refresh"
      @copy="handleCopyDownloadingTaskInfo"
      @clear-finished="handleDeleteDownloadedTask"
      @clear-all="handleDeleteAllDownloadedTask"
      @open-folder="handleOpenDownloadedFolder"
      @cancel-task="cancelDownloadTask"
      @retry-task="retryDownloadTask"
      @reveal="revealDownload"
    />

    <!-- Create Folder Dialog -->
    <CustomModal
      v-model:visible="isShowCreateFolderDialog"
      width="520px"
      height="auto"
      :title="t('pages.manage.bucket.createFolder')"
      :description="currentLocationLabel"
    >
      <form class="p-5" @submit.prevent="confirmCreateFolder">
        <CustomInput
          v-model="newFolderName"
          :title="t('pages.manage.bucket.inputFolderTitle')"
          :placeholder="t('pages.manage.bucket.inputFolderTitle')"
        />
      </form>
      <template #footer>
        <CustomButton type="secondary" :text="t('common.cancel')" @click="isShowCreateFolderDialog = false" />
        <CustomButton
          :icon="FolderPlusIcon"
          :disabled="!newFolderName.trim()"
          :text="t('common.confirm')"
          @click="confirmCreateFolder"
        />
      </template>
    </CustomModal>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowDownIcon,
  ArrowDownToLineIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ClipboardIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  FolderPlusIcon,
  GitBranchIcon,
  GlobeIcon,
  GridIcon,
  InfoIcon,
  LayoutGridIcon,
  LinkIcon,
  ListIcon,
  LoaderCircleIcon,
  PencilLineIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  Rows3Icon,
  Rows4Icon,
  SearchIcon,
  ShrinkIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
} from '@lucide/vue'
import { useLocalStorage } from '@vueuse/core'
import { computed, onActivated, onBeforeMount, onBeforeUnmount, onDeactivated, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomInput from '@/components/common/CustomInput.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import SingleSelect from '@/components/common/SingleSelect.vue'
import { useFilePreview } from '@/composables/useFilePreview'
import useMessage from '@/composables/useMessage'
import BucketBreadcrumb from '@/manage/components/bucket/BucketBreadcrumb.vue'
import BucketDownloadPanel from '@/manage/components/bucket/BucketDownloadPanel.vue'
import BucketFileInfoDialog from '@/manage/components/bucket/BucketFileInfoDialog.vue'
import BucketFileList from '@/manage/components/bucket/BucketFileList.vue'
import BucketPagination from '@/manage/components/bucket/BucketPagination.vue'
import BucketPreviewDialogs from '@/manage/components/bucket/BucketPreviewDialogs.vue'
import BucketRenameDialog from '@/manage/components/bucket/BucketRenameDialog.vue'
import BucketSingleRenameDialog from '@/manage/components/bucket/BucketSingleRenameDialog.vue'
import BucketUploadPanel from '@/manage/components/bucket/BucketUploadPanel.vue'
import ToolbarMenu, { type ToolbarMenuOption } from '@/manage/components/ToolbarMenu.vue'
import { useBucketDeletion } from '@/manage/composables/useBucketDeletion'
import { useBucketDomains } from '@/manage/composables/useBucketDomains'
import { useBucketDownloads } from '@/manage/composables/useBucketDownloads'
import { useBucketListing } from '@/manage/composables/useBucketListing'
import { useBucketUploads } from '@/manage/composables/useBucketUploads'
import { useTransferTasks } from '@/manage/composables/useTransferTasks'
import { invalidateBucketPaths } from '@/manage/services/bucketDatabase'
import { getConfig } from '@/manage/services/configService'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketFile } from '@/manage/types/bucket'
import { formatFileSize } from '@/manage/utils/filePresentation'
import type { PreviewKind, PreviewSource } from '@/manage/utils/filePreview'
import { fileTaskStates } from '@/manage/utils/fileTaskState'
import { textFileExt, videoExt } from '@/manage/utils/fileTypes'
import { formatLink } from '@/manage/utils/linkFormat'
import { type CopyFormat, linkFormatList, preSignedUrlFormat } from '@/manage/utils/linkFormat'
import {
  type FileColumn,
  fileDate,
  fileSize,
  fileType,
  formatCollectionDate,
  formatCollectionSize,
} from '@/utils/fileCollection'
import { IRPCActionType } from '#/constants/rpcActions'
import { trimPath } from '#/utils/url'

const { configMap: configMapProp } = defineProps<{
  configMap: Record<string, any>
}>()

const filePreview = useFilePreview()

const previewFileName = ref('')

let viewGeneration = 0

let unmounted = false

let scrollTimeout: ReturnType<typeof setTimeout> | undefined

const { t } = useI18n()

const message = useMessage()

const manageStore = useManageStore()

const configMap = ref<Record<string, any>>(JSON.parse(JSON.stringify(configMapProp)))

const tableActive = ref(true)

onActivated(() => {
  tableActive.value = true
})

onDeactivated(() => {
  tableActive.value = false
})

const isContentFullscreen = defineModel<boolean>('fullscreen', { default: false })

const storedLayoutStyle = useLocalStorage<'list' | 'table' | 'grid'>('manage-bucket-page-layout-style', 'grid')

const layoutStyle = computed({
  get: () => (storedLayoutStyle.value === 'grid' ? ('grid' as const) : ('table' as const)),
  set: (value: 'grid' | 'table') => {
    storedLayoutStyle.value = value
  },
})

const tableDensity = useLocalStorage<'compact' | 'comfortable'>('manage-bucket-table-density', 'compact')

const GRID_COLUMNS_MIN = 1

const GRID_COLUMNS_MAX = 12

const storedGridColumns = useLocalStorage<number>('manage-bucket-grid-columns', 5)

const gridColumns = computed({
  get: () => Math.min(GRID_COLUMNS_MAX, Math.max(GRID_COLUMNS_MIN, Math.round(Number(storedGridColumns.value) || 5))),
  set: value => {
    storedGridColumns.value = value
  },
})

const isShowFileInfo = ref(false)

const currentShowedFileInfo = ref({} as any)

const currentPrefix = ref('/')

const currentPicBedName = computed<string>(() => manageStore.config.picBed[configMap.value.alias].picBedName)

const { customDomainList, currentCustomDomain, handleChangeCustomUrl, initCustomDomainList } = useBucketDomains({
  configMap,
  currentPicBedName,
  getGeneration: () => viewGeneration,
  isDisposed: () => unmounted,
})

const {
  fileListings,
  isLoadingData,
  isShowLoadingPage,
  currentPageNumber,
  availablePageCount,
  lastPageNumber,
  allPagesLoaded,
  totalItemCount,
  loadingPage,
  isFindingNewest,
  scannedItemCount,
  currentPageFilesInfo,
  selectedKeys,
  searchText,
  sortAscending,
  currentSortType,
  paging,
  resetParam,
  forceRefreshFileList,
  changePage,
  goToLastPage,
  showNewestFiles,
  removeListedEntries,
  sortFile,
  cancelLoading,
  listingParams,
  listingIdentity,
  getTableKeyOfDb,
} = useBucketListing({
  configMap,
  currentPrefix,
  currentPicBedName,
  currentCustomDomain,
  isDisposed: () => unmounted,
  invalidateListings,
  getColumns: () => tableColumns.value,
  closeUrlDialog: () => {
    urlToUpload.value = ''
    urlImportFailures.value = []
    dialogVisible.value = false
  },
  onReset: () => {
    currentDownloadFileList.length = 0
    isShowFileInfo.value = false
    isShowCreateFolderDialog.value = false
    newFolderName.value = ''
    draggingFiles.value = false
  },
  onSorted: () => {
    virtualScrollerRef.value?.resetCopyDropdown()
  },
})

const uploadTaskList = ref([] as IUploadTask[])

const downloadTaskList = ref([] as IDownloadTask[])

const draggingFiles = ref(false)
const uploadPanel = useTemplateRef('uploadPanel')
const searchInput = useTemplateRef('searchInput')
const bucketPage = useTemplateRef('bucketPage')

function onAreaDrag(event: DragEvent) {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  event.stopPropagation()
  event.dataTransfer.dropEffect = 'copy'
  draggingFiles.value = true
}

function onAreaDragLeave(event: DragEvent) {
  if (!(event.relatedTarget instanceof Node) || !(event.currentTarget as Element).contains(event.relatedTarget))
    draggingFiles.value = false
}

function onAreaDrop(event: DragEvent) {
  draggingFiles.value = false
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  event.stopPropagation()
  showUploadDialog()
  void uploadPanel.value?.onDrop(event)
}

const isShowCreateFolderDialog = ref(false)

const newFolderName = ref('')

const virtualScrollerRef = useTemplateRef('virtualScrollerRef')

const sortTypeList = ['init', 'name', 'size', 'time', 'ext', 'status', 'check']

const filterList = computed(() => {
  return getList()
})

const selectedItems = computed(() =>
  selectedKeys.size ? filterList.value.filter(item => selectedKeys.has(item.key)) : [],
)

const selectedFileCount = computed(() => selectedItems.value.filter(item => !item.isDir).length)

const singleFileSelected = computed(() => selectedItems.value.length === 1 && !selectedItems.value[0].isDir)
const renameButtonLabel = computed(() =>
  t(singleFileSelected.value ? 'pages.manage.bucket.renameFile' : 'pages.manage.bucket.batchRename'),
)

const isAllSelected = computed(
  () => filterList.value.length > 0 && selectedItems.value.length === filterList.value.length,
)

// Keep each segment's position in the prefix: handleBreadcrumbClick slices the prefix by that index.
const breadcrumbs = computed(() =>
  String(configMap.value.prefix ?? '/')
    .replace(/\/$/g, '')
    .split('/')
    .map((name, index) => ({ name, index }))
    .filter(segment => segment.index === 0 || segment.name),
)

const currentLocationLabel = computed(() =>
  [
    configMap.value.bucketName || t('pages.manage.bucket.rootFolder'),
    ...breadcrumbs.value.slice(1).map(segment => segment.name),
  ].join(' / '),
)

const domainControl = computed<'select' | 'input' | 'text' | 'none'>(() => {
  if (isShowCustomDomainSelectList.value && customDomainList.value.length > 1 && isAutoCustomDomain.value)
    return 'select'
  if (isShowCustomDomainInput.value) return 'input'
  return currentCustomDomain.value ? 'text' : 'none'
})

const copyMenuOptions = computed<ToolbarMenuOption[]>(() => [
  ...linkFormatList.map(value => ({ value, label: t(`pages.manage.bucket.linkFormat.${value}`) })),
  ...(isShowPresignedUrl.value
    ? [{ value: preSignedUrlFormat, label: t('pages.manage.bucket.linkFormat.presign') }]
    : []),
])

const sortMenuOptions = computed<ToolbarMenuOption[]>(() =>
  sortTypeList.map(value => ({
    value,
    label: t(`pages.manage.bucket.sort.${value}`),
    checked: currentSortType.value === value,
  })),
)

const loadingToasts = computed(() => [
  // Paged listings show their progress and cancel action in the pagination footer.
  ...(isLoadingData.value && !paging.value
    ? [{ key: 'list', text: t('pages.manage.bucket.loading'), cancel: cancelLoading }]
    : []),
  ...(isLoadingDownloadData.value
    ? [{ key: 'download', text: t('pages.manage.bucket.prepareDownload'), cancel: cancelDownloadLoading }]
    : []),
])

const badgeClass = 'ml-1 rounded-full bg-bg-secondary px-1.5 text-xs font-semibold text-accent tabular-nums'
const toolGroupClass = 'flex h-[32px] items-center gap-0.5 rounded-lg border border-border-secondary p-0.5'

const toolButtonClass =
  'flex h-full min-w-[28px] cursor-pointer items-center justify-center rounded-md px-1.5 text-secondary transition-colors duration-fast not-disabled:hover:bg-accent/10 not-disabled:hover:text-accent focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:bg-accent! aria-pressed:text-white!'

const linkButtonClass =
  'cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-medium text-accent hover:bg-accent/10 focus-visible:focus-ring'

const isShowCustomDomainSelectList = computed(() =>
  ['tcyun', 'aliyun', 'qiniu', 'github'].includes(currentPicBedName.value),
)

const isShowCustomDomainInput = computed(() =>
  ['aliyun', 'qiniu', 'tcyun', 's3plist', 'webdavplist', 'local', 'sftp'].includes(currentPicBedName.value),
)

const isAutoCustomDomain = computed(() =>
  manageStore.config.picBed[configMap.value.alias].isAutoCustomUrl === undefined
    ? true
    : manageStore.config.picBed[configMap.value.alias].isAutoCustomUrl,
)

const isShowRenameFileIcon = computed(() =>
  ['tcyun', 'aliyun', 'qiniu', 'upyun', 's3plist', 'webdavplist', 'local', 'sftp'].includes(currentPicBedName.value),
)

const calculateAllFileSize = computed(() => {
  const knownSize =
    formatFileSize(currentPageFilesInfo.value.reduce((total: number, item: any) => total + (fileSize(item) ?? 0), 0)) ||
    '0'
  return currentPageFilesInfo.value.some(item => !item.isDir && fileSize(item) === undefined)
    ? `≥ ${knownSize}`
    : knownSize
})

const isUsePreSignedUrl = computed(() => manageStore.config.settings.isUsePreSignedUrl ?? false)

const isIgnoreCase = computed(() => manageStore.config.settings.isIgnoreCase ?? false)

const isShowCreateNewFolder = computed(() =>
  ['aliyun', 'github', 'local', 'qiniu', 'tcyun', 's3plist', 'upyun', 'webdavplist', 'sftp'].includes(
    currentPicBedName.value,
  ),
)

const isShowPresignedUrl = computed(() =>
  ['aliyun', 'github', 'qiniu', 's3plist', 'tcyun', 'webdavplist'].includes(currentPicBedName.value),
)

const taskStates = computed(() =>
  fileTaskStates(
    uploadTaskList.value,
    configMap.value.alias,
    currentPicBedName.value,
    configMap.value.bucketName || '',
  ),
)

function taskLabel(item: any) {
  if (deletingTargets.value.scope === deletionScope() && deletingTargets.value.keys.has(item.key))
    return t('common.fileTable.deleting')
  if (failedDeletionKeys.value.has(item.key)) return t('common.fileTable.deleteFailed')
  const task = taskStates.value.get(item.key)
  if (!task || !['queuing', 'uploading', 'uploaded', 'failed', 'paused', 'canceled'].includes(task.status))
    return undefined
  const label = t(`common.fileTable.tasks.${task.status}`)
  return task.status === 'uploading' ? `${label} ${Math.round(task.progress || 0)}%` : label
}

const tableColumns = computed<FileColumn<BucketFile>[]>(() => [
  { key: 'name', label: t('common.fileTable.name'), width: 260, value: item => item.fileName },
  {
    key: 'ext',
    label: t('common.fileTable.type'),
    width: 90,
    value: item => (item.isDir ? t('common.fileTable.folder') : fileType(item)),
  },
  { key: 'size', label: t('common.fileTable.size'), width: 100, value: fileSize, format: formatCollectionSize },
  { key: 'time', label: t('common.fileTable.date'), width: 180, value: fileDate, format: formatCollectionDate },
  // No provider column: every row of a bucket listing shares the account shown in the header.
  { key: 'status', label: t('common.fileTable.task'), width: 160, value: taskLabel },
])

const {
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
} = useBucketUploads({
  configMap,
  currentPrefix,
  currentCustomDomain,
  cacheScope,
  getGeneration: () => viewGeneration,
  isDisposed: () => unmounted,
})

function cacheScope() {
  return { provider: currentPicBedName.value, bucketKey: getTableKeyOfDb('') }
}

const {
  downloadListings,
  isShowDownloadPanel,
  isLoadingDownloadData,
  currentDownloadFileList,
  showDownloadDialog,
  handleFolderBatchDownload,
  handleBatchDownload,
  downloadFiles,
  cancelDownloadLoading,
} = useBucketDownloads({
  configMap,
  currentPrefix,
  currentPicBedName,
  currentCustomDomain,
  getGeneration: () => viewGeneration,
  isDisposed: () => unmounted,
  listingIdentity,
  listingParams,
  selectedItems,
  handleCancelCheck,
})

const {
  isDeleting,
  deletingTargets,
  activeDeletionState,
  failedDeletionKeys,
  handleBatchDeleteInfo,
  handleDeleteFile,
  deletionScope,
  retryFailedDeletions,
} = useBucketDeletion({
  configMap,
  currentPrefix,
  currentPicBedName,
  currentCustomDomain,
  getGeneration: () => viewGeneration,
  isDisposed: () => unmounted,
  selectedItems,
  isLoadingData,
  getTableKeyOfDb,
  onDeleted: removeListedEntries,
})

const singleRename = useTemplateRef('singleRename')
const renameDialog = useTemplateRef('renameDialog')

function handleBatchRenameFile() {
  if (singleFileSelected.value) handleRenameFile(selectedItems.value[0])
  else renameDialog.value?.openBatch()
}

function handleRenameFile(item: BucketFile) {
  singleRename.value?.open(
    item,
    {
      provider: currentPicBedName.value,
      accountId: configMap.value.alias,
      bucketName: configMap.value.bucketName || '',
      region: configMap.value.bucketConfig?.Location || '',
    },
    cacheScope(),
  )
}

const {
  uploadTasks,
  downloadTasks,
  uploadBadge,
  downloadBadge,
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
} = useTransferTasks({
  tableActive,
  uploadTaskList,
  downloadTaskList,
  downloadDir: () => manageStore.config.settings.downloadDir,
  onDownloadRetryFailed: () => message.error(t('pages.manage.bucket.retryDownloadFailed')),
  onSuccess: action =>
    message.success(t(action === 'copy' ? 'pages.manage.bucket.copySuccess' : 'pages.manage.bucket.deleteSuccess')),
})

watch([layoutStyle, searchText, tableDensity], () => {
  virtualScrollerRef.value?.resetCopyDropdown()
})

watch(
  () => configMapProp,
  async newValue => {
    invalidateListings()
    const generation = viewGeneration
    currentPageFilesInfo.value = []
    selectedKeys.clear()
    currentDownloadFileList.length = 0
    isShowLoadingPage.value = true
    configMap.value = JSON.parse(JSON.stringify(newValue))
    await initCustomDomainList(generation)
    if (unmounted || generation !== viewGeneration) return
    void resetParam()
    void manageStore.refreshConfig()
  },
  { deep: true, immediate: true, flush: 'sync' },
)

function getList() {
  if (!searchText.value) {
    return currentPageFilesInfo.value
  }
  return currentPageFilesInfo.value.filter((item: any) => {
    if (isIgnoreCase.value) {
      return item.fileName.toLowerCase().includes(searchText.value.toLowerCase())
    } else {
      return item.fileName.includes(searchText.value)
    }
  })
}

function handleGetWebdavConfig() {
  return manageStore.config.picBed[configMap.value.alias]
}

function toggleContentFullscreen() {
  isContentFullscreen.value = !isContentFullscreen.value
}

function handleBucketContainerScroll() {
  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
  }
  scrollTimeout = setTimeout(() => {
    if (virtualScrollerRef.value) {
      virtualScrollerRef.value.refresh()
    }
  }, 16)
}

function handleShowFileInfo(item: any) {
  isShowFileInfo.value = true
  currentShowedFileInfo.value = item
}

async function handleBreadcrumbClick(index: number) {
  const targetPrefix =
    currentPrefix.value
      .split('/')
      .slice(0, index + 1)
      .join('/') + '/'
  configMap.value.prefix = targetPrefix
  await resetParam(false)
}

async function handleClickFile(item: any) {
  if (item.isDir) {
    configMap.value.prefix = `/${item.key.replace(/\/+$/, '')}/`
    await resetParam(false)
    return
  }

  const fileName = (item.fileName ?? '').toLowerCase()
  const extension = window.node.path.extname(fileName)
  let kind: PreviewKind
  if (item.isImage) kind = 'image'
  else if (extension === '.md') kind = 'markdown'
  else if (textFileExt.includes(extension) || textFileExt.includes(fileName)) kind = 'text'
  else if (videoExt.includes(extension)) kind = 'video'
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
    source.read = () => window.electron.triggerRPC<Uint8Array>(IRPCActionType.MANAGE_GET_FILE_PREVIEW, alias, { key })
  } else if (
    (isUsePreSignedUrl.value && ['aliyun', 'tcyun', 'qiniu', 's3plist', 'github'].includes(provider)) ||
    (provider === 'github' && configMap.value.bucketConfig.private)
  ) {
    const alias = configMap.value.alias
    const params = handleGetS3Config(item)
    source.sign = () =>
      window.electron.triggerRPC<string>(IRPCActionType.MANAGE_GET_PRE_SIGNED_URL, alias, {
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

async function handleChangeCustomUrlInput() {
  invalidateListings()
  const generation = viewGeneration
  await handleChangeCustomUrl()
  if (unmounted || generation !== viewGeneration) return
  await forceRefreshFileList()
}

function invalidateListings() {
  viewGeneration++
  filePreview.close()
  fileListings.cancel()
  downloadListings.cancel()
  isLoadingData.value = false
  isLoadingDownloadData.value = false
}

function setItemSelected(item: BucketFile, selected: boolean) {
  if (selected) selectedKeys.add(item.key)
  else selectedKeys.delete(item.key)
}

function handleCancelCheck() {
  selectedKeys.clear()
}

function handleReverseCheck() {
  for (const item of currentPageFilesInfo.value) setItemSelected(item, !selectedKeys.has(item.key))
}

function handleCheckAllChange() {
  const allSelected = selectedItems.value.length === filterList.value.length
  setAllSelected(!allSelected)
}

function setAllSelected(selected: boolean) {
  for (const item of filterList.value) setItemSelected(item, selected)
}

async function handleCreateFolder() {
  newFolderName.value = ''
  isShowCreateFolderDialog.value = true
}

async function confirmCreateFolder() {
  const value = newFolderName.value.trim()
  if (!value) {
    return
  }

  isShowCreateFolderDialog.value = false

  try {
    const folderName = trimPath(value)
    if (!folderName) return
    const param = {
      // tcyun
      bucketName: configMap.value.bucketName,
      region: configMap.value.bucketConfig.Location,
      key: currentPrefix.value.slice(1) + folderName + '/',
      githubBranch: currentCustomDomain.value,
    }
    const cache = cacheScope()
    const folderPath = currentPrefix.value + folderName
    const res = await window.electron.triggerRPC<any>(
      IRPCActionType.MANAGE_CREATE_BUCKET_FOLDER,
      configMap.value.alias,
      param,
    )
    if (res) {
      await invalidateBucketPaths(cache, [folderPath])
      message.success(t('pages.manage.bucket.createSuccess'))
    } else {
      message.error(t('pages.manage.bucket.createFailed'))
    }
  } catch (_error) {
    message.error(t('pages.manage.bucket.createFailed'))
  }
}

async function handleBatchCopyInfo() {
  if (selectedItems.value.length === 0) {
    message.warning(t('pages.manage.bucket.selectFileMsg'))
    return
  }
  const result = {} as IStringKeyMap
  selectedItems.value.forEach((item: any) => {
    result[item.fileName] = item
  })
  await window.electron.clipboard.writeText(JSON.stringify(result, null, 2))
  message.success(`${t('pages.manage.bucket.copySuccess')}`)
}

async function copyLink(item: any, type: string) {
  const encode = !!(await getConfig('settings.isEncodeUrl'))
  await copyToClipboard(
    formatLink(item.url, item.fileName, type, encode, customPasteFormat.value, item.key || item.Key),
  )
  virtualScrollerRef.value?.resetCopyDropdown()
}

const customPasteFormat = computed(
  () =>
    manageStore.config.picBed[configMap.value.alias]?.customPasteFormat ||
    manageStore.config.settings.customPasteFormat,
)

async function handleBatchCopyLink(type: CopyFormat) {
  if (!selectedItems.value.length) {
    message.warning(t('pages.manage.bucket.selectFileMsg'))
    return
  }
  try {
    const result: string[] = []
    const files = selectedItems.value
    const format = customPasteFormat.value
    const encode = type !== preSignedUrlFormat && !!(await getConfig('settings.isEncodeUrl'))
    for (const item of files) {
      if (item.isDir) continue
      if (type === preSignedUrlFormat) {
        const url = await getPreSignedUrl(item)
        if (typeof url !== 'string' || !url.trim() || url === 'error') {
          throw new Error('Failed to generate a pre-signed URL')
        }
        // Signing parameters must be copied exactly as returned by the provider.
        result.push(url)
      } else {
        result.push(formatLink(item.url, item.fileName, type, encode, format, item.key || item.Key))
      }
    }
    await window.electron.clipboard.writeText(result.join('\n'))
    message.success(t('pages.manage.bucket.copySuccess'))
  } catch {
    message.error(
      t(type === preSignedUrlFormat ? 'pages.manage.bucket.copyPreSignedUrlFailed' : 'pages.manage.bucket.copyFailed'),
    )
  }
}

function handleGetS3Config(item: any) {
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

async function getPreSignedUrl(item: any) {
  const param = {
    // tcyun
    bucketName: configMap.value.bucketName,
    region: configMap.value.bucketConfig.Location,
    key: item.key,
    customUrl: currentCustomDomain.value,
    expires: manageStore.config.settings.PreSignedExpire,
    githubPrivate: configMap.value.bucketConfig.private,
    rawUrl: item.url,
  }
  return await window.electron.triggerRPC<any>(IRPCActionType.MANAGE_GET_PRE_SIGNED_URL, configMap.value.alias, param)
}

async function copyToClipboard(text: string) {
  await window.electron.clipboard.writeText(String(text))
  message.success(t('pages.manage.bucket.copySuccess'))
  virtualScrollerRef.value?.onCopied()
}

function onBucketKeydown(event: KeyboardEvent) {
  if (
    !tableActive.value ||
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    document.querySelector('[data-dialog-id], [role="menu"]:popover-open, [data-copy-menu]')
  )
    return
  const target = event.target as HTMLElement | null
  if (target && target !== document.body && target !== document.documentElement && !bucketPage.value?.contains(target))
    return
  const key = event.key.toLowerCase()
  const command = event.ctrlKey || event.metaKey
  if (command && key === 'f') {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
    return
  }
  if (!command && (key === 'f5' || key === 'f11')) {
    event.preventDefault()
    if (event.repeat) return
    if (key === 'f11') toggleContentFullscreen()
    else if (!isLoadingData.value) void forceRefreshFileList()
    return
  }
  if (target?.closest('input:not([type="checkbox"]), textarea, select, [contenteditable="true"], [role="textbox"]')) {
    if (target === searchInput.value && key === 'escape') {
      searchText.value = ''
      searchInput.value?.blur()
    }
    return
  }
  if (command) {
    if (key !== 'a' || event.shiftKey) return
    setAllSelected(true)
  } else if (key === 'escape') handleCancelCheck()
  else if (key === 'f2' && selectedFileCount.value && isShowRenameFileIcon.value) {
    handleBatchRenameFile()
  } else if (key === 'delete' && selectedItems.value.length) {
    if (!event.repeat) void handleBatchDeleteInfo()
  } else if (key === 'backspace') {
    if (currentPrefix.value !== configMap.value.baseDir && breadcrumbs.value.length > 1) {
      void handleBreadcrumbClick(breadcrumbs.value.at(-2)!.index)
    }
  } else if (key === ' ' && selectedItems.value.length === 1 && !target?.closest('button, input, [role="button"]')) {
    void handleClickFile(selectedItems.value[0])
  } else return
  event.preventDefault()
}

onBeforeMount(() => document.addEventListener('keydown', onBucketKeydown))

onBeforeUnmount(() => {
  unmounted = true
  viewGeneration++
  fileListings.dispose()
  downloadListings.dispose()
  document.removeEventListener('keydown', onBucketKeydown)
  if (scrollTimeout) clearTimeout(scrollTimeout)
})
</script>
