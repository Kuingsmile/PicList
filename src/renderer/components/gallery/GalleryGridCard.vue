<template>
  <div
    role="toolbar"
    :aria-label="item.fileName"
    :aria-description="t('pages.gallery.cardNavigation')"
    class="group/card relative flex h-full w-full flex-col overflow-hidden rounded-lg border bg-bg-secondary shadow-sm transition-all duration-fast ease-apple hover:shadow-md"
    :class="selected ? 'border-accent ring-2 ring-accent/40' : 'border-border hover:border-accent/60'"
    @focusin="activeControl = ($event.target as HTMLElement).dataset.cardControl || 'preview'"
    @keydown="moveHorizontalFocus($event, '[data-card-control]')"
  >
    <div
      class="relative flex min-h-0 flex-1 cursor-pointer items-center justify-center overflow-hidden bg-bg-tertiary focus-visible:focus-ring focus-visible:-outline-offset-2"
      role="button"
      data-card-control="preview"
      :tabindex="activeControl === 'preview' ? 0 : -1"
      :aria-label="
        hasSelection
          ? t('common.fileTable.selectFile', { name: item.fileName || '' })
          : `${t('common.fileTable.open')}: ${item.fileName || ''}`
      "
      @keydown.enter.prevent="emit('open')"
      @keydown.space.prevent="emit('select', !selected, $event.shiftKey)"
      @click="handleCardClick($event)"
    >
      <img
        v-if="src !== undefined"
        decoding="async"
        loading="lazy"
        :src
        :alt="item.fileName || ''"
        class="object-contain transition-transform duration-medium ease-apple group-hover/card:scale-[1.03]"
        :class="getGalleryFileIconSource(item) ? 'h-[56px] w-[56px]' : 'h-full w-full'"
        draggable="false"
        @load="emit('load')"
        @error="emit('error')"
      />
      <div
        v-if="!getGalleryFileIconSource(item) && !loaded"
        class="absolute inset-0 flex items-center justify-center bg-bg-tertiary"
      >
        <div class="h-[22px] w-[22px] animate-spin rounded-full border-2 border-border-secondary border-t-accent" />
      </div>
      <div v-if="selected" class="pointer-events-none absolute inset-0 bg-accent/10" aria-hidden="true" />
    </div>

    <!-- Selection checkbox -->
    <label
      class="absolute top-2 left-2 z-1 flex cursor-pointer transition-opacity duration-fast ease-apple group-focus-within/card:opacity-100 group-hover/card:opacity-100"
      :class="hasSelection ? 'opacity-100' : 'opacity-0'"
      @click.stop
    >
      <input
        data-card-control="checkbox"
        :tabindex="activeControl === 'checkbox' ? 0 : -1"
        :checked="selected"
        type="checkbox"
        class="peer sr-only"
        :aria-label="t('common.fileTable.selectFile', { name: item.fileName || '' })"
        @click="emit('select', ($event.currentTarget as HTMLInputElement).checked, $event.shiftKey)"
      />
      <span
        class="group/check flex h-[28px] w-[28px] items-center justify-center rounded-md bg-bg-secondary/90 shadow-sm backdrop-blur-sm transition-all duration-fast ease-apple peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
        aria-hidden="true"
      >
        <CheckIcon v-if="selected" :size="16" :stroke-width="3" class="text-white" />
        <span
          v-else
          class="h-[16px] w-[16px] rounded-sm border-2 border-accent/60 transition-colors duration-fast ease-apple group-hover/check:border-accent"
        />
      </span>
    </label>

    <!-- Quick actions -->
    <div
      class="absolute top-2 right-2 z-1 flex gap-1 opacity-0 transition-opacity duration-fast ease-apple group-focus-within/card:opacity-100 group-hover/card:opacity-100"
    >
      <button
        v-for="action in cardActions"
        :key="action.key"
        v-tooltip="action.label"
        :data-card-control="action.key"
        :tabindex="activeControl === action.key ? 0 : -1"
        type="button"
        :aria-label="action.label"
        class="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-md bg-bg-secondary/90 text-main shadow-sm backdrop-blur-sm transition-all duration-fast ease-apple focus-visible:focus-ring"
        :class="action.key === 'delete' ? 'hover:bg-danger hover:text-white' : 'hover:bg-accent hover:text-white'"
        @click.stop="action.run()"
      >
        <component :is="action.icon" :size="15" aria-hidden="true" />
      </button>
    </div>

    <div class="flex shrink-0 flex-wrap items-center gap-x-1 gap-y-0.5 border-t border-border-secondary px-3 py-2">
      <button
        type="button"
        data-card-control="filename"
        :tabindex="activeControl === 'filename' ? 0 : -1"
        class="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left focus-visible:focus-ring"
        :aria-label="t('common.fileTable.selectFile', { name: item.fileName || '' })"
        :aria-pressed="selected"
        @click.stop="emit('select', !selected, $event.shiftKey)"
      >
        <span class="flex min-w-0 items-center gap-2">
          <span v-tooltip.overflow="item.fileName || ''" class="min-w-0 flex-1 truncate text-sm font-medium text-main">
            {{ formatFileName(item.fileName || '') }}
          </span>
          <span
            v-if="fileType(item)"
            class="shrink-0 rounded bg-accent/10 px-1.5 py-px text-[10px] font-semibold text-accent uppercase"
          >
            {{ fileType(item) }}
          </span>
        </span>
        <span class="flex min-w-0 items-center gap-1 text-xs text-secondary">
          <span class="truncate">{{ provider }}</span>
          <template v-if="item.updatedAt">
            <span aria-hidden="true">·</span>
            <span class="shrink-0 tabular-nums">{{ formatCardDate(item) }}</span>
          </template>
        </span>
      </button>
      <GalleryItemTags
        data-card-control="tags"
        :tabindex="activeControl === 'tags' ? 0 : -1"
        :tags="item.galleryTags"
        :name="item.fileName || ''"
        :class="item.galleryTags.length ? 'basis-full' : 'shrink-0'"
        @edit="emit('editTags')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, ClipboardIcon, EditIcon, Maximize2Icon, TrashIcon } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import GalleryItemTags from '@/components/gallery/GalleryItemTags.vue'
import { fileDate, fileType } from '@/utils/fileCollection'
import { getGalleryFileIconSource } from '@/utils/galleryPreview'
import { moveHorizontalFocus } from '@/utils/keyboardNavigation'

const { item, selected, hasSelection, src, loaded, provider } = defineProps<{
  item: IGalleryItem
  selected: boolean
  hasSelection: boolean
  src: string | undefined
  loaded: boolean
  provider: string
}>()
const emit = defineEmits<{
  select: [selected: boolean, extend: boolean]
  open: []
  copy: []
  edit: []
  remove: []
  editTags: []
  load: []
  error: []
}>()
const { t } = useI18n()
const activeControl = ref('preview')
const cardActions = computed(() => [
  { key: 'open', icon: Maximize2Icon, label: t('common.fileTable.open'), run: () => emit('open') },
  { key: 'copy', icon: ClipboardIcon, label: t('pages.gallery.copy'), run: () => emit('copy') },
  { key: 'edit', icon: EditIcon, label: t('pages.gallery.edit'), run: () => emit('edit') },
  { key: 'delete', icon: TrashIcon, label: t('pages.gallery.delete'), run: () => emit('remove') },
])
function handleCardClick(event: MouseEvent) {
  if (hasSelection || event.shiftKey || event.ctrlKey || event.metaKey) emit('select', !selected, event.shiftKey)
  else emit('open')
}
function formatFileName(name: string) {
  return window.node.path.basename(name)
}

function formatCardDate(item: IGalleryItem) {
  const date = fileDate(item)
  return date === undefined ? '' : new Date(date).toLocaleDateString()
}
</script>
