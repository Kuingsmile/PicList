<template>
  <TransitionRoot
    :show="gallerySliderControl.visible"
    as="template"
    enter="transition-opacity duration-200 ease-apple motion-reduce:transition-none"
    enter-from="opacity-0"
    leave="transition-opacity duration-200 ease-apple motion-reduce:transition-none"
    leave-to="opacity-0"
    @after-leave="finishClose"
  >
    <Dialog
      static
      :open="gallerySliderControl.visible && isTopmost"
      :data-dialog-id="dialogId"
      :inert="!isTopmost || undefined"
      :aria-hidden="!isTopmost || undefined"
      :style="{ zIndex }"
      class="fixed inset-0 flex items-center justify-center outline-none"
      @click.stop
      @keydown="handleKeydown"
      @close="handleClose"
    >
      <div class="absolute inset-0 bg-black/50" :class="{ 'advanced-animation': enableAdvancedAnimation }" />
      <DialogPanel
        class="relative flex max-h-[90vh] max-w-[90vw] flex-col overflow-hidden rounded-xl bg-surface shadow-lg"
      >
        <button
          class="absolute top-4 right-4 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-danger bg-danger/70 text-white hover:bg-danger hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
          :aria-label="t('common.close')"
          @click="handleClose"
        >
          <XIcon :size="24" />
        </button>

        <!-- Zoom controls -->
        <div class="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-lg bg-black/70 p-2">
          <button
            class="inline-flex h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="t('pages.gallery.zoomOut')"
            :disabled="scale <= minimumScale || previewFailed || previewLoading"
            @click="zoomOut"
          >
            <span>-</span>
          </button>
          <span class="min-w-[50px] text-center text-sm font-medium text-white">{{ Math.round(scale * 100) }}%</span>
          <button
            class="inline-flex h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="t('pages.gallery.zoomIn')"
            :disabled="scale >= 5 || previewFailed || previewLoading"
            @click="zoomIn"
          >
            <span>+</span>
          </button>
          <button
            class="inline-flex h-8 w-8 items-center justify-center rounded-sm text-white hover:bg-accent focus-visible:focus-ring"
            :aria-label="t('pages.gallery.rotateImage')"
            :title="t('pages.gallery.rotateImage')"
            :disabled="previewFailed || previewLoading"
            @click="rotate"
          >
            <RotateCw :size="18" />
          </button>
          <button
            class="inline-flex h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 px-[8px] py-0 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="previewFailed || previewLoading"
            @click="resetImageTransform"
          >
            {{ t('common.reset') }}
          </button>
        </div>

        <div class="relative flex min-h-0 items-center">
          <button
            class="prev absolute top-1/2 left-[12px] z-10 inline-flex h-[40px] w-[40px] min-w-[32px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="t('pages.gallery.previousImage')"
            :disabled="displayedIndex === 0"
            @click.stop="navigateImage(-1)"
          >
            <ChevronLeftIcon :size="24" />
          </button>

          <div
            ref="viewerRef"
            class="relative flex h-[80vh] w-[90vw] touch-none items-center justify-center overflow-hidden bg-black select-none"
            @wheel.prevent="handleImageWheel"
            @pointerdown="pointerDown"
            @pointermove="pointerMove"
            @pointerup="pointerEnd"
            @pointercancel="pointerEnd"
            @lostpointercapture="pointerEnd"
          >
            <img
              v-if="displayedImage?.src"
              :key="displayedIndex + ':' + displayedImage.src + ':' + previewAttempt"
              :referrerpolicy="displayedImage.referrerPolicy"
              decoding="async"
              :src="displayedImage?.src"
              :alt="displayedImage?.intro"
              class="block h-auto max-h-none w-auto max-w-none shrink-0 origin-center object-contain"
              :style="imageTransformStyle"
              @load="onPreviewImageLoad"
              @error="onPreviewImageError"
              @dragstart.prevent
              @contextmenu.prevent
            />
            <div
              v-if="previewLoading || previewFailed"
              role="status"
              class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black text-sm text-white"
            >
              {{ t(previewFailed ? 'pages.gallery.previewUnavailable' : 'pages.gallery.previewLoading') }}
              <button
                v-if="previewFailed"
                class="inline-flex h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 px-[8px] py-0 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
                @click="retryPreview"
              >
                {{ t('pages.gallery.refresh') }}
              </button>
            </div>
          </div>

          <button
            class="next absolute top-1/2 right-[12px] z-10 inline-flex h-[40px] w-[40px] min-w-[32px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border-0 bg-black/65 text-white not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="t('pages.gallery.nextImage')"
            :disabled="displayedIndex === displayedTotal - 1"
            @click.stop="navigateImage(1)"
          >
            <ChevronRightIcon :size="24" />
          </button>
        </div>

        <div
          class="flex shrink-0 flex-wrap items-center justify-between gap-2 border border-border-secondary px-6 py-4 max-sm:px-3 max-sm:py-2"
        >
          <DialogTitle as="h3" class="m-0 mr-4 flex-1 overflow-hidden text-base font-semibold text-ellipsis text-main">
            {{ displayedImage?.intro }}
          </DialogTitle>
          <div class="mr-4 text-sm font-semibold whitespace-nowrap text-main">
            {{ displayedIndex + 1 }} / {{ displayedTotal }}
          </div>
          <div class="text-center text-xs font-medium text-main">
            {{ t('pages.gallery.previewHelp') }}
          </div>
        </div>
      </DialogPanel>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { Dialog, DialogPanel, DialogTitle, TransitionRoot } from '@headlessui/vue'
import { ChevronLeftIcon, ChevronRightIcon, RotateCw, XIcon } from '@lucide/vue'
import { useResizeObserver } from '@vueuse/core'
import { computed, onMounted, reactive, ref, shallowRef, useTemplateRef, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

import { useDialogFocus } from '@/composables/useDialogFocus'
import { getConfig } from '@/services/configService'

const gallerySliderControl = defineModel<{
  visible: boolean
  index: number
}>('gallerySliderControl', { required: true })

const props = defineProps<{
  currentPreviewImage: { src: string; intro?: string; referrerPolicy?: ReferrerPolicy } | undefined
  total: number
}>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useI18n()
const viewerRef = useTemplateRef('viewerRef')
const enableAdvancedAnimation = ref(false)
const { dialogId, isTopmost, zIndex, restoreFocus } = useDialogFocus(() => gallerySliderControl.value.visible)
const displayedImage = shallowRef<typeof props.currentPreviewImage>()
const displayedIndex = ref(0)
const displayedTotal = ref(0)
const previewLoading = ref(true)
const previewFailed = ref(false)
const previewAttempt = ref(0)
const viewport = reactive({ width: 0, height: 0, left: 0, top: 0 })
const imageSize = reactive({ width: 0, height: 0 })
const rotation = ref(0)
const scale = ref(1)
const offset = reactive({ x: 0, y: 0 })
let fitToViewer = true
const rotated = computed(() =>
  rotation.value % 180 ? { width: imageSize.height, height: imageSize.width } : imageSize,
)
const fitScale = computed(() =>
  viewport.width && viewport.height && rotated.value.width && rotated.value.height
    ? Math.min(1, viewport.width / rotated.value.width, viewport.height / rotated.value.height)
    : 1,
)
const minimumScale = computed(() => Math.min(0.1, fitScale.value))
const limitX = computed(() => Math.max(0, (rotated.value.width * scale.value - viewport.width) / 2))
const limitY = computed(() => Math.max(0, (rotated.value.height * scale.value - viewport.height) / 2))
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(value, limit))
const dragging = ref(false)
const imageTransformStyle = computed(() => ({
  transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation.value}deg) scale(${scale.value})`,
  cursor: dragging.value ? 'grabbing' : limitX.value || limitY.value ? 'grab' : 'default',
}))

function pan(x: number, y: number) {
  offset.x = clamp(x, limitX.value)
  offset.y = clamp(y, limitY.value)
}

function measure() {
  const rect = viewerRef.value?.getBoundingClientRect()
  if (!rect) return
  Object.assign(viewport, { width: rect.width, height: rect.height, left: rect.left, top: rect.top })
  if (fitToViewer) scale.value = fitScale.value
  pan(offset.x, offset.y)
}
useResizeObserver(viewerRef, measure)

interface Point {
  x: number
  y: number
}
const pointers = new Map<number, Point>()
let swipeStart: Point | undefined
function clearGesture() {
  pointers.clear()
  swipeStart = undefined
  dragging.value = false
}
function resetImageTransform() {
  fitToViewer = true
  rotation.value = 0
  scale.value = fitScale.value
  pan(0, 0)
  clearGesture()
}

// Keep the last visible frame, title and counter while the dialog fades out.
watchEffect(() => {
  const { visible, index } = gallerySliderControl.value
  if (!visible) return
  displayedIndex.value = index
  displayedTotal.value = props.total
  displayedImage.value = props.currentPreviewImage
})
watch(
  [
    () => gallerySliderControl.value.visible,
    displayedIndex,
    () => displayedImage.value?.src,
    () => !!displayedImage.value,
  ],
  ([visible]) => {
    if (!visible) {
      clearGesture()
      return
    }
    previewAttempt.value++
    previewFailed.value = !!displayedImage.value && !displayedImage.value.src
    previewLoading.value = !previewFailed.value
    imageSize.width = imageSize.height = 0
    resetImageTransform()
  },
  { immediate: true },
)
watch(
  () => [gallerySliderControl.value.visible, props.total] as const,
  ([visible, total]) => {
    if (!visible) return
    if (!total) handleClose()
    else if (gallerySliderControl.value.index >= total) gallerySliderControl.value = { visible, index: total - 1 }
  },
)

function zoomToScale(value: number, from: Point = { x: 0, y: 0 }, to = from) {
  if (previewLoading.value || previewFailed.value) return
  const next = Math.max(minimumScale.value, Math.min(5, value))
  const ratio = next / scale.value
  fitToViewer = false
  scale.value = next
  pan(to.x + (offset.x - from.x) * ratio, to.y + (offset.y - from.y) * ratio)
}
function point(event: MouseEvent): Point {
  return {
    x: event.clientX - viewport.left - viewport.width / 2,
    y: event.clientY - viewport.top - viewport.height / 2,
  }
}
function handleImageWheel(event: WheelEvent) {
  if (event.deltaY) zoomToScale(scale.value * (event.deltaY < 0 ? 1.1 : 1 / 1.1), point(event))
}
function rotate() {
  if (previewLoading.value || previewFailed.value) return
  rotation.value = (rotation.value + 90) % 360
  if (fitToViewer) scale.value = fitScale.value
  pan(-offset.y, offset.x)
}
function navigateImage(direction: number) {
  const index = gallerySliderControl.value.index + direction
  if (index >= 0 && index < props.total) gallerySliderControl.value = { visible: true, index }
}
function finishClose() {
  if (!gallerySliderControl.value.visible) displayedImage.value = undefined
  void restoreFocus()
}
function handleClose() {
  gallerySliderControl.value = { ...gallerySliderControl.value, visible: false }
}
function handleKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !isTopmost.value || event.ctrlKey || event.metaKey || event.altKey) return
  switch (event.key.toLowerCase()) {
    case 'arrowleft':
      navigateImage(-1)
      break
    case 'arrowright':
      navigateImage(1)
      break
    case 'r':
      rotate()
      break
    case '=':
    case '+':
      zoomIn()
      break
    case '-':
      zoomOut()
      break
    case '0':
      resetImageTransform()
      break
    default:
      return
  }
  event.preventDefault()
}
function zoomOut() {
  zoomToScale(scale.value / 1.2)
}
function zoomIn() {
  zoomToScale(scale.value * 1.2)
}

function pointerDown(event: PointerEvent) {
  if (event.button !== 0 || previewFailed.value || previewLoading.value || pointers.size >= 2) return
  viewerRef.value?.setPointerCapture(event.pointerId)
  pointers.set(event.pointerId, point(event))
  swipeStart = pointers.size === 1 && !limitX.value && !limitY.value ? point(event) : undefined
  dragging.value = !swipeStart
}
function pointerMove(event: PointerEvent) {
  const previous = pointers.get(event.pointerId)
  if (!previous) return
  const next = point(event)
  pointers.set(event.pointerId, next)
  const other = pointers.size === 2 ? [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1] : undefined
  if (other) {
    const before = Math.hypot(previous.x - other.x, previous.y - other.y)
    const after = Math.hypot(next.x - other.x, next.y - other.y)
    const midpoint = (p: Point) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 })
    if (before && after) zoomToScale((scale.value * after) / before, midpoint(previous), midpoint(next))
  } else if (!swipeStart) {
    pan(offset.x + next.x - previous.x, offset.y + next.y - previous.y)
  }
}
function pointerEnd(event: PointerEvent) {
  if (!pointers.delete(event.pointerId)) return
  if (!pointers.size && swipeStart && event.type === 'pointerup') {
    const delta = point(event).x - swipeStart.x
    if (Math.abs(delta) > 100) navigateImage(delta > 0 ? -1 : 1)
  }
  swipeStart = undefined
  dragging.value = pointers.size > 0
}

function onPreviewImageLoad(event: Event) {
  const img = event.target as HTMLImageElement
  imageSize.width = img.naturalWidth
  imageSize.height = img.naturalHeight
  measure()
  previewLoading.value = false
  previewFailed.value = false
}
function onPreviewImageError() {
  previewFailed.value = true
  previewLoading.value = false
}
function retryPreview() {
  emit('retry')
  previewFailed.value = false
  previewLoading.value = true
  previewAttempt.value++
}
onMounted(async () => {
  enableAdvancedAnimation.value =
    (await getConfig<boolean>('settings.enableAdvancedAnimation').catch(() => false)) ?? false
})
</script>
