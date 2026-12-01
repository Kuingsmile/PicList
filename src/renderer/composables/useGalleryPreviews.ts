import { computed, reactive, type Ref, ref, watch } from 'vue'

import { rendererIpc } from '@/services/rendererIpc'
import { getGalleryFileIconSource, getGalleryPreviewSource, getJxlPreviewSource } from '@/utils/galleryPreview'
import { IRPCActionType } from '#/constants/rpcActions'
import { PreviewCache } from '#/utils/previewCache'
import { addCacheBustParam as withCacheBustParam } from '#/utils/url'

interface GalleryPreviewOptions {
  filteredIds: Ref<string[]>
  visibleGalleryIndexes: Ref<number[]>
  galleryItemsByKey: Ref<Map<string, IGalleryItem>>
  galleryActive: Ref<boolean>
  isAlwaysForceReload: Ref<boolean>
}

export function useGalleryPreviews({
  filteredIds,
  visibleGalleryIndexes,
  galleryItemsByKey,
  galleryActive,
  isAlwaysForceReload,
}: GalleryPreviewOptions) {
  const imageLoadStates = reactive<Record<string, boolean>>({})

  const imageErrorStates = reactive<Record<string, boolean>>({})

  const displayImageSources = reactive<Record<string, string>>({})

  const jxlPreviewCache = reactive<Record<string, string>>({})

  const jxlPreviewLoading = reactive<Record<string, boolean>>({})

  const jxlPreviewErrors = reactive<Record<string, boolean>>({})

  const previewCache = new PreviewCache(jxlPreviewCache)

  const cacheBustToken = ref(Date.now())

  let jxlPreviewGeneration = 0

  const activeJxlPreviewSources = computed(() => {
    const sources = new Set<string>()
    for (const item of galleryItemsByKey.value.values()) {
      const path = getJxlPreviewSource(item)
      if (path) sources.add(path)
    }
    return sources
  })
  const addCacheBustParam = (url: string | undefined) => withCacheBustParam(url, cacheBustToken.value)

  function onImageLoad(item: IGalleryItem) {
    const id = item.key || ''
    imageLoadStates[id] = true
    if (getJxlPreviewSource(item)) {
      updateDisplayImageSource(item)
    }
  }

  function onImageError(item: IGalleryItem) {
    const id = item.key || ''
    imageLoadStates[id] = false
    if (ensureJxlPreview(item)) {
      return
    }

    imageErrorStates[id] = true
    updateDisplayImageSource(item)
  }

  function getPreviewSource(item: ImgInfo) {
    const itemKey = item.key || ''
    const previewPath = getJxlPreviewSource(item)
    if (previewPath && jxlPreviewCache[previewPath]) {
      previewCache.touch(previewPath)
    }

    return getGalleryPreviewSource(
      item,
      jxlPreviewCache,
      jxlPreviewLoading,
      jxlPreviewErrors,
      itemKey ? imageLoadStates[itemKey] : false,
    )
  }

  function buildDisplayImageSrc(item: IGalleryItem) {
    const fileIconSource = getGalleryFileIconSource(item)
    if (fileIconSource) return fileIconSource

    if (imageErrorStates[item.key || '']) return './errorLoading.png'
    const src = getJxlPreviewSource(item) ? getPreviewSource(item) : item.src || item.galleryPath || item.imgUrl || ''
    return isAlwaysForceReload.value ? addCacheBustParam(src) : src
  }

  function updateDisplayImageSource(item?: IGalleryItem) {
    if (!item?.key) return
    if (!galleryItemsByKey.value.has(item.key)) return
    displayImageSources[item.key] = buildDisplayImageSrc(item)
  }

  function syncVisibleDisplayImageSources(indexes: number[] = visibleGalleryIndexes.value) {
    const visible = new Set(indexes.map(index => filteredIds.value[index]))
    for (const key of Object.keys(displayImageSources)) {
      if (!visible.has(key)) delete displayImageSources[key]
    }
    for (const key of visible) updateDisplayImageSource(galleryItemsByKey.value.get(key))
  }

  function invalidateJxlPreviewCache() {
    jxlPreviewGeneration += 1
    previewCache.clear()
    Object.keys(jxlPreviewLoading).forEach(key => {
      delete jxlPreviewLoading[key]
    })
    Object.keys(jxlPreviewErrors).forEach(key => {
      delete jxlPreviewErrors[key]
    })
  }

  function pruneJxlPreviewState() {
    const activeSources = activeJxlPreviewSources.value
    Object.keys(jxlPreviewCache).forEach(previewPath => {
      if (!activeSources.has(previewPath)) {
        previewCache.delete(previewPath)
      }
    })
    Object.keys(jxlPreviewLoading).forEach(previewPath => {
      if (!activeSources.has(previewPath)) {
        delete jxlPreviewLoading[previewPath]
      }
    })
    Object.keys(jxlPreviewErrors).forEach(previewPath => {
      if (!activeSources.has(previewPath)) {
        delete jxlPreviewErrors[previewPath]
      }
    })
  }

  function handleVisibleIndexesChange(indexes: number[]) {
    visibleGalleryIndexes.value = indexes
    syncVisibleDisplayImageSources(visibleGalleryIndexes.value)
  }

  function ensureJxlPreview(item?: IGalleryItem): boolean {
    if (!galleryActive.value) return false
    const previewPath = getJxlPreviewSource(item)
    if (!previewPath || jxlPreviewErrors[previewPath]) {
      return false
    }

    if (jxlPreviewCache[previewPath]) {
      updateDisplayImageSource(item)
      return true
    }

    if (jxlPreviewLoading[previewPath]) {
      return true
    }

    jxlPreviewLoading[previewPath] = true
    const previewGeneration = jxlPreviewGeneration
    const previewRequestSource = isAlwaysForceReload.value ? addCacheBustParam(previewPath) : previewPath
    updateDisplayImageSource(item)
    rendererIpc
      .triggerRPC<string | undefined>(IRPCActionType.GALLERY_GET_JXL_PREVIEW, previewRequestSource, true)
      .then(previewSrc => {
        if (previewGeneration !== jxlPreviewGeneration || !activeJxlPreviewSources.value.has(previewPath)) {
          return
        }
        if (previewSrc) {
          previewCache.set(previewPath, previewSrc)
          delete jxlPreviewErrors[previewPath]
        } else {
          jxlPreviewErrors[previewPath] = true
        }
      })
      .catch(() => {
        if (previewGeneration !== jxlPreviewGeneration || !activeJxlPreviewSources.value.has(previewPath)) {
          return
        }
        jxlPreviewErrors[previewPath] = true
      })
      .finally(() => {
        if (previewGeneration !== jxlPreviewGeneration) {
          return
        }
        delete jxlPreviewLoading[previewPath]
        updateDisplayImageSource(item)
      })

    return true
  }

  watch(isAlwaysForceReload, resetPreviews)

  watch(galleryItemsByKey, () => {
    for (const state of [imageLoadStates, imageErrorStates]) {
      for (const key of Object.keys(state)) if (!galleryItemsByKey.value.has(key)) delete state[key]
    }
    pruneJxlPreviewState()
    syncVisibleDisplayImageSources()
  })

  function clearPreviews() {
    invalidateJxlPreviewCache()
    for (const state of [displayImageSources, imageLoadStates, imageErrorStates]) {
      for (const key of Object.keys(state)) delete state[key]
    }
  }

  function resetPreviews() {
    const loadedSources = Object.entries(displayImageSources).filter(
      ([key]) => imageLoadStates[key] && !imageErrorStates[key],
    )
    if (isAlwaysForceReload.value) cacheBustToken.value = Math.max(Date.now(), cacheBustToken.value + 1)
    clearPreviews()
    syncVisibleDisplayImageSources()

    // A mounted image with the same src won't emit another load event.
    for (const [key, src] of loadedSources) {
      if (displayImageSources[key] === src) imageLoadStates[key] = true
    }
  }

  return {
    imageLoadStates,
    displayImageSources,
    buildDisplayImageSrc,
    onImageLoad,
    onImageError,
    ensureJxlPreview,
    handleVisibleIndexesChange,
    resetPreviews,
    clearPreviews,
  }
}
