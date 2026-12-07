<template>
  <div
    ref="containerRef"
    class="relative min-h-0 min-w-0 overflow-auto contain-[layout_style] [overflow-anchor:none]"
    @scroll="handleScroll"
  >
    <table
      v-if="viewMode === 'table'"
      class="w-full table-fixed border-separate border-spacing-0"
      :style="{ minWidth: `${tableMinWidth}px` }"
      :aria-label="tableLabel"
      :aria-rowcount="items.length + 1"
    >
      <slot name="columns" />
      <thead ref="headerRef" class="sticky top-0 z-3">
        <slot name="header" />
      </thead>
      <tbody>
        <tr v-if="viewportOffset > 0" aria-hidden="true">
          <td :colspan="tableColumns" class="border-0 p-0 leading-0" :style="{ height: `${viewportOffset}px` }" />
        </tr>
        <slot v-for="row in visibleRows" :key="row.key" :item="row.item" :index="row.index" :loaded="row.loaded" />
        <tr v-if="bottomSpace > 0" aria-hidden="true">
          <td :colspan="tableColumns" class="border-0 p-0 leading-0" :style="{ height: `${bottomSpace}px` }" />
        </tr>
      </tbody>
    </table>
    <div v-else class="relative w-full" :style="{ height: `${gridCalculations.totalHeight}px` }">
      <div class="absolute top-0 left-0 w-full" :style="viewportStyle">
        <div v-for="row in visibleRows" :key="row.key" :style="{ height: `${itemHeight}px`, minWidth: 0 }">
          <slot :item="row.item" :index="row.index" :loaded="row.loaded" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends object">
import {
  computed,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'

import { useVirtualGrid } from '@/composables/useVirtualGrid'

defineSlots<{
  columns?: () => unknown
  header?: () => unknown
  default?: (props: { item: T; index: number; loaded: boolean; key?: string | number }) => unknown
}>()

interface Breakpoint {
  min: number
  cols: number
}

interface ScrollAnchor {
  key: string | number
  index: number
  fraction: number
}

const {
  items,
  itemHeight,
  gridBreakpoints = [],
  bufferFactor = 0.5,
  keyField = 'id',
  itemPadding = 8,
  viewMode = 'grid',
  tableColumns = 1,
  tableMinWidth = 800,
  tableLabel = '',
  resolveItem = undefined,
} = defineProps<{
  items: readonly T[]
  itemHeight: number
  gridBreakpoints?: Breakpoint[]
  bufferFactor?: number
  keyField?: string
  itemPadding?: number
  viewMode?: 'list' | 'grid' | 'table'
  tableColumns?: number
  tableMinWidth?: number
  resolveItem?: (item: T) => T | undefined
  tableLabel?: string
}>()

const emit = defineEmits<{ visibleIndexesChange: [indexes: number[]] }>()
const containerRef = useTemplateRef('containerRef')
const headerRef = useTemplateRef('headerRef')
const containerHeight = ref(0)
const containerWidth = ref(0)
let observer: ResizeObserver | undefined
let anchor: ScrollAnchor | undefined
let restoring = false
let restoreVersion = 0
let active = true

const itemKey = (item: T, index: number): string | number =>
  ((item as Record<string, unknown>)?.[keyField] as string | number | undefined) ?? index
const itemKeys = computed<(string | number)[]>(previous => {
  const keys = items.map(itemKey)
  return previous?.length === keys.length && keys.every((key, index) => key === previous[index]) ? previous : keys
})
const sortedBreakpoints = computed(() => [...gridBreakpoints].sort((a, b) => a.min - b.min))
const effectiveCols = computed(() => {
  if (viewMode !== 'grid') return 1
  let cols = 1
  for (const bp of sortedBreakpoints.value) {
    if (containerWidth.value >= bp.min) cols = Math.max(1, bp.cols)
  }
  return cols
})

const { gridCalculations, visibleIndexes, viewportOffset, scrollTop, updateScrollTop } = useVirtualGrid({
  items: () => items,
  itemHeight: () => itemHeight,
  rowGap: () => (viewMode === 'grid' ? itemPadding : 0),
  containerHeight,
  gridItems: effectiveCols,
  bufferFactor: () => bufferFactor,
})

const visibleRows = computed(() =>
  visibleIndexes.value.map(index => {
    const entry = items[index]
    const item = resolveItem ? resolveItem(entry) : entry
    return { index, key: itemKey(entry, index), item: item ?? entry, loaded: !!item }
  }),
)

const bottomSpace = computed(() =>
  Math.max(0, gridCalculations.value.totalHeight - viewportOffset.value - visibleIndexes.value.length * itemHeight),
)
const viewportStyle = computed(() => ({
  transform: `translateY(${viewportOffset.value}px)`,
  display: 'grid',
  gridTemplateColumns: `repeat(${effectiveCols.value}, minmax(0, 1fr))`,
  gap: viewMode === 'grid' ? `${itemPadding}px` : '0',
}))

function captureAnchor(): ScrollAnchor | undefined {
  // At the top, keep showing the first row even if a streamed listing is reordered.
  if (scrollTop.value === 0 || !items.length) return undefined
  const { rowStride, itemsPerRow } = gridCalculations.value
  const row = Math.floor(scrollTop.value / rowStride)
  const index = Math.min(items.length - 1, row * itemsPerRow)
  return { key: itemKey(items[index], index), index, fraction: (scrollTop.value - row * rowStride) / rowStride }
}

function scrollToOffset(offset: number) {
  const container = containerRef.value
  if (!container) return
  updateScrollTop(offset)
  container.scrollTop = scrollTop.value
  updateScrollTop(container.scrollTop)
  anchor = captureAnchor()
}

async function restoreAnchor(saved = anchor) {
  if (!active) return
  const version = ++restoreVersion
  restoring = true
  try {
    await nextTick()
    if (version !== restoreVersion || !containerRef.value) return
    measure()
    // Wait for the new spacer height before assigning scrollTop (the browser clamps it).
    await nextTick()
    if (version !== restoreVersion || !containerRef.value) return
    const found = saved ? itemKeys.value.indexOf(saved.key) : -1
    const index = Math.max(0, Math.min(items.length - 1, found < 0 ? (saved?.index ?? 0) : found))
    const { rowStride, itemsPerRow } = gridCalculations.value
    scrollToOffset((Math.floor(index / itemsPerRow) + (saved?.fraction ?? 0)) * rowStride)
  } finally {
    if (version === restoreVersion) restoring = false
  }
}

function measure() {
  const container = containerRef.value
  if (!container) return
  const style = getComputedStyle(container)
  containerWidth.value = container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
  containerHeight.value = Math.max(
    0,
    container.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom) -
      (headerRef.value?.offsetHeight ?? 0),
  )
}

function handleScroll() {
  if (restoring || !containerRef.value) return
  updateScrollTop(containerRef.value.scrollTop)
  anchor = captureAnchor()
}

function scrollTo(index: number, align: 'start' | 'nearest' = 'start') {
  const { rowStride, itemsPerRow } = gridCalculations.value
  const top = Math.floor(Math.max(0, Math.min(index, items.length - 1)) / itemsPerRow) * rowStride
  if (align === 'nearest' && top >= scrollTop.value && top + itemHeight <= scrollTop.value + containerHeight.value)
    return
  scrollToOffset(align === 'nearest' && top > scrollTop.value ? top + itemHeight - containerHeight.value : top)
}

function refresh() {
  if (!active) return
  measure()
  void restoreAnchor()
}

const anchorWatcher = watch(
  [itemKeys, () => itemHeight, () => viewMode, effectiveCols],
  ([keys], [previousKeys]) => {
    if (anchor && keys !== previousKeys && !keys.includes(anchor.key)) {
      const remaining = new Set(keys)
      if (!previousKeys.some(key => remaining.has(key))) anchor = undefined
    }
    void restoreAnchor()
  },
  { flush: 'pre' },
)
const visibleIndexesWatcher = watch(visibleIndexes, indexes => emit('visibleIndexesChange', indexes), {
  immediate: true,
  flush: 'post',
})

watch(
  headerRef,
  (header, previous) => {
    if (previous) observer?.unobserve(previous)
    if (header) observer?.observe(header)
    refresh()
  },
  { flush: 'post' },
)

onMounted(() => {
  observer = new ResizeObserver(refresh)
  observer.observe(containerRef.value!)
  if (headerRef.value) observer.observe(headerRef.value)
  refresh()
})
onActivated(() => {
  active = true
  anchorWatcher.resume()
  visibleIndexesWatcher.resume()
  refresh()
})
onDeactivated(() => {
  active = false
  anchorWatcher.pause()
  visibleIndexesWatcher.pause()
  restoreVersion++
  restoring = false
})
onBeforeUnmount(() => {
  active = false
  restoreVersion++
  observer?.disconnect()
})

defineExpose({
  scrollTo,
  scrollToTop: () => scrollToOffset(0),
  scrollToBottom: () => scrollToOffset(gridCalculations.value.totalHeight),
  refresh,
  captureAnchor,
  restoreAnchor,
  pageSize: computed(() => Math.max(1, Math.floor(containerHeight.value / itemHeight))),
})
</script>
