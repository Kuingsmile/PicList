<template>
  <figure class="my-3 min-w-0">
    <canvas
      ref="canvas"
      width="720"
      height="420"
      role="img"
      :aria-label="t('pages.imageProcess.design.sample')"
      class="mx-auto block max-h-64 w-full rounded-lg bg-bg-tertiary object-contain"
    />
    <figcaption class="mt-1 text-center text-xs text-secondary">
      {{ t('pages.imageProcess.design.sample') }} · {{ geometry.width }} × {{ geometry.height }} px
      <span v-if="mark && preset"> · {{ preset.name }}</span>
      <span v-if="assetError"> · {{ t('pages.imageProcess.design.sampleAssetError') }}</span>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import defaultWatermarkImage from 'piclist/dist/assets/piclist.png?url'
import { computed, ref, shallowRef, useTemplateRef, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  imageProcessingDefaults,
  type ResolvedImageProcessingConfig,
  type WatermarkPreset,
} from '@/utils/imageProcessingConfig'
import { presetAppearance } from '@/utils/watermarkAppearance'

const { settings } = defineProps<{ settings: ResolvedImageProcessingConfig }>()
const { t } = useI18n()
const canvas = useTemplateRef('canvas')
const sampleWidth = 960
const sampleHeight = 600
const geometry = computed(() => {
  const c = settings.compress
  let w = sampleWidth,
    h = sampleHeight
  if (c.isReSizeByPercent.value) {
    const percent = Number(c.reSizePercent.value)
    if (percent > 0) {
      w *= percent / 100
      h *= percent / 100
    }
  } else if (c.isReSize.value) {
    const width = Number(c.reSizeWidth.value),
      height = Number(c.reSizeHeight.value)
    if (width > 0 && height > 0) {
      w = width
      h = height
    } else if (width > 0) {
      w = width
      h *= width / sampleWidth
    } else if (height > 0) {
      const ratio = height / (c.longEdgeAsHeight.value ? sampleWidth : sampleHeight)
      w *= ratio
      h *= ratio
    }
  }
  if (c.skipReSizeOfSmallImg.value) {
    w = Math.min(w, sampleWidth)
    h = Math.min(h, sampleHeight)
  }
  w = Math.max(1, Math.round(w))
  h = Math.max(1, Math.round(h))
  const angle = ((c.isRotate.value ? Number(c.rotateDegree.value) % 360 : 0) * Math.PI) / 180
  const cos = Math.abs(Math.cos(angle)),
    sin = Math.abs(Math.sin(angle))
  return {
    w,
    h,
    angle,
    width: Math.max(1, Math.round(w * cos + h * sin)),
    height: Math.max(1, Math.round(w * sin + h * cos)),
  }
})
const preset = computed(() =>
  settings.watermark.randomWatermark.value
    ? (settings.watermark.watermarkPresets.value as WatermarkPreset[]).find(p => p.enabled)
    : undefined,
)
const mark = computed(() => {
  const w = settings.watermark
  if (!w.isAddWatermark.value) return
  if (w.randomWatermark.value) return preset.value && presetAppearance(preset.value)
  return presetAppearance(Object.fromEntries(Object.entries(w).map(([key, option]) => [key, option.value])))
})
const bitmap = shallowRef<HTMLImageElement>()
const font = shallowRef<FontFace>()
const assetError = ref(false)
watch(
  [
    () => mark.value?.watermarkType,
    () => (mark.value?.watermarkType === 'image' ? mark.value.watermarkImagePath : mark.value?.watermarkFontPath),
  ],
  async ([kind, path], _, onCleanup) => {
    bitmap.value = undefined
    font.value = undefined
    assetError.value = false
    if (!kind) return
    let active = true
    let url = ''
    let face: FontFace | undefined
    onCleanup(() => {
      active = false
      if (url) URL.revokeObjectURL(url)
      if (face) document.fonts.delete(face)
    })
    try {
      if (kind === 'text') {
        if (!path) return
        const bytes = new Uint8Array(await window.node.fs.readFile(path))
        if (!active) return
        face = new FontFace('sample-' + crypto.randomUUID(), bytes)
        await face.load()
        if (active) {
          document.fonts.add(face)
          font.value = face
        }
      } else {
        const img = new Image()
        if (path) {
          const bytes = new Uint8Array(await window.node.fs.readFile(path))
          if (!active) return
          url = URL.createObjectURL(new Blob([bytes], { type: window.node.mime.lookup(path) || '' }))
        }
        img.src = url || defaultWatermarkImage
        await img.decode()
        if (active) bitmap.value = img
      }
    } catch {
      if (active) assetError.value = true
    }
  },
  { immediate: true },
)

// An asymmetric scene makes flips and rotation visible even without a user file.
function landscape(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, 600)
  sky.addColorStop(0, '#467dab')
  sky.addColorStop(0.7, '#f5caa3')
  sky.addColorStop(1, '#c98c85')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 960, 600)
  ctx.fillStyle = '#ffe2a5'
  ctx.beginPath()
  ctx.arc(700, 165, 66, 0, Math.PI * 2)
  ctx.fill()
  for (const [color, points] of [
    ['#6a7690', [0, 380, 190, 190, 365, 375, 540, 235, 710, 365, 845, 275, 960, 365]],
    ['#394e67', [0, 470, 145, 390, 280, 425, 470, 265, 605, 395, 780, 320, 960, 455]],
    ['#233f4a', [0, 490, 210, 455, 410, 505, 590, 435, 775, 465, 960, 410]],
  ] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, 600)
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
    ctx.lineTo(960, 600)
    ctx.fill()
  }
}
const date = new Date()
const pad = (n: number, length = 2) => String(n).padStart(length, '0')
const tokens: Record<string, string> = {
  filename: 'sample',
  timestamp: String(+date),
  timestampS: String(Math.floor(+date / 1000)),
  Y: String(date.getFullYear()),
  y: String(date.getFullYear()).slice(-2),
  m: pad(date.getMonth() + 1),
  d: pad(date.getDate()),
  h: pad(date.getHours()),
  i: pad(date.getMinutes()),
  s: pad(date.getSeconds()),
  ms: pad(date.getMilliseconds(), 3),
}

function drawMark(ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) {
  const m = mark.value
  if (!m || !width || !height) return
  const img = m.watermarkType === 'image' ? bitmap.value : undefined
  if (m.watermarkType === 'image' && !img) return
  const text = (m.watermarkText || '测试').replace(/\{(\w+)\}/g, (token, key: string) => tokens[key] ?? token)
  const family = font.value?.family || 'sans-serif'
  ctx.font = '100px ' + family
  const metrics = ctx.measureText(text)
  const textHeight = Math.max(1, metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent)
  const aspect = img ? img.naturalWidth / img.naturalHeight : Math.max(1, metrics.width) / textHeight
  const relativeSize = m.watermarkScaleRatio > 0 && m.watermarkScaleRatio <= 1 ? m.watermarkScaleRatio : 0.15
  const w =
    !img && m.watermarkFontSize > 0 ? ((metrics.width * m.watermarkFontSize) / 100) * scale : width * relativeSize
  const h = w / aspect
  const angle = (m.watermarkDegree * Math.PI) / 180
  const cos = Math.abs(Math.cos(angle)),
    sin = Math.abs(Math.sin(angle))
  const bw = w * cos + h * sin,
    bh = w * sin + h * cos
  const fit = Math.min(1, width / bw, height / bh)
  if (!Number.isFinite(fit) || !(w > 0)) return
  // Rasterize one bounded tile. Repetition remains constant-cost even for tiny watermarks.
  const tile = document.createElement('canvas')
  tile.width = Math.max(1, Math.round(bw * fit))
  tile.height = Math.max(1, Math.round(bh * fit))
  const pen = tile.getContext('2d')!
  pen.translate(tile.width / 2, tile.height / 2)
  pen.rotate(angle)
  if (img) {
    pen.globalAlpha = Math.min(255, Math.max(0, m.watermarkImageOpacity)) / 255
    pen.drawImage(img, (-w * fit) / 2, (-h * fit) / 2, w * fit, h * fit)
  } else {
    pen.scale((h * fit) / textHeight, (h * fit) / textHeight)
    pen.font = '100px ' + family
    pen.textAlign = 'center'
    pen.fillStyle = m.watermarkColor || imageProcessingDefaults.watermark.watermarkColor
    pen.fillText(text, 0, (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  }
  const pos = m.watermarkPosition
  const x = (width - tile.width) * (pos.includes('west') ? 0 : pos.includes('east') ? 1 : 0.5)
  const y = (height - tile.height) * (pos.includes('north') ? 0 : pos.includes('south') ? 1 : 0.5)
  ctx.translate(x, y)
  if (m.isFullScreenWatermark) {
    ctx.fillStyle = ctx.createPattern(tile, 'repeat')!
    ctx.fillRect(-x, -y, width, height)
  } else ctx.drawImage(tile, 0, 0)
}

watchEffect(() => {
  const el = canvas.value,
    ctx = el?.getContext('2d')
  if (!el || !ctx) return
  const { w, h, angle, width, height } = geometry.value
  const scale = Math.min(el.width / Math.max(sampleWidth, width), el.height / Math.max(sampleHeight, height))
  ctx.clearRect(0, 0, el.width, el.height)
  ctx.save()
  ctx.translate(el.width / 2, el.height / 2)
  ctx.save()
  ctx.rotate(angle)
  ctx.scale(
    ((settings.compress.isFlop.value ? -1 : 1) * w * scale) / sampleWidth,
    ((settings.compress.isFlip.value ? -1 : 1) * h * scale) / sampleHeight,
  )
  ctx.translate(-sampleWidth / 2, -sampleHeight / 2)
  landscape(ctx)
  ctx.restore()
  ctx.translate((-width * scale) / 2, (-height * scale) / 2)
  drawMark(ctx, width * scale, height * scale, scale)
  ctx.restore()
})
</script>
