<template>
  <ImagePreview
    v-model:gallery-slider-control="slider"
    :current-preview-image="currentImage"
    :total="images.length"
    @retry="retryImage"
  />
  <CustomModal
    v-if="preview?.loading && preview.kind !== 'image'"
    :visible="true"
    width="26rem"
    height="auto"
    :title="fileName"
    @update:visible="filePreview.close"
  >
    <p class="p-4">{{ t('pages.gallery.previewLoading') }}</p>
  </CustomModal>
  <BucketTextPreview
    v-if="preview && !preview.loading && (preview.kind === 'markdown' || preview.kind === 'text')"
    :key="item?.key"
    :file-name="fileName"
    :preview="preview"
    @copy="emit('copy', $event)"
    @close="filePreview.close"
    @saved="onSaved"
  />
  <CustomModal v-model:visible="showPdf" :title="fileName" width="85vw" height="90vh" :scrollable="false">
    <embed v-if="showPdf" :src="previewContent" type="application/pdf" :title="fileName" class="block h-full w-full" />
  </CustomModal>

  <CustomModal
    v-model:visible="isShowVideoFileDialog"
    width="90vw"
    height="90vh"
    :title="fileName || t('pages.manage.bucket.play')"
  >
    <div class="flex h-full w-full items-center justify-center bg-black">
      <video
        v-if="isShowVideoFileDialog"
        class="h-full w-full object-contain"
        :src="previewContent"
        :volume="0.6"
        preload="metadata"
        controls
        playsinline
        @error="handlePreviewError('video')"
      />
    </div>
  </CustomModal>

  <CustomModal
    v-model:visible="isShowAudioFileDialog"
    width="26rem"
    height="auto"
    :title="fileName || t('pages.manage.bucket.play')"
  >
    <div class="p-4">
      <audio
        v-if="isShowAudioFileDialog"
        class="w-full"
        :src="previewContent"
        :volume="0.6"
        preload="metadata"
        controls
        @error="handlePreviewError('audio')"
      />
    </div>
  </CustomModal>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomModal from '@/components/common/CustomModal.vue'
import ImagePreview from '@/components/ImagePreview.vue'
import type { useFilePreview } from '@/composables/useFilePreview'
import type { BucketFile } from '@/manage/types/bucket'
import { getPreviewReferrerPolicy } from '@/manage/utils/filePreview'

const BucketTextPreview = defineAsyncComponent(() => import('./BucketTextPreview.vue'))
const {
  filePreview,
  item = undefined,
  images,
} = defineProps<{
  filePreview: ReturnType<typeof useFilePreview>
  item?: BucketFile
  images: BucketFile[]
}>()
const emit = defineEmits<{ error: []; copy: [text: string]; open: [item: BucketFile]; saved: [] }>()
const { t } = useI18n()
const fileName = computed(() => item?.fileName ?? '')
const preview = computed(() => filePreview.preview.value)
const previewContent = computed(() => preview.value?.content ?? '')
const showPdf = filePreview.visible('pdf')
const isShowVideoFileDialog = filePreview.visible('video')
const isShowAudioFileDialog = filePreview.visible('audio')
const slider = computed({
  get: () => ({
    visible: preview.value?.kind === 'image',
    index: Math.max(
      0,
      images.findIndex(i => i.key === item?.key),
    ),
  }),
  set: ({ visible, index }) => {
    if (!visible) filePreview.close()
    else if (images[index]) emit('open', images[index])
  },
})
const currentImage = computed(() =>
  preview.value?.kind === 'image' && !preview.value.loading
    ? {
        src: previewContent.value,
        intro: fileName.value,
        referrerPolicy: getPreviewReferrerPolicy(previewContent.value),
      }
    : undefined,
)
function onSaved() {
  filePreview.close()
  emit('saved')
}
function retryImage() {
  if (item) emit('open', item)
}
function handlePreviewError(kind: 'video' | 'audio') {
  if (preview.value?.kind === kind) emit('error')
}
</script>
