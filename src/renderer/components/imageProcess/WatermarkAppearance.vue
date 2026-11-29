<template>
  <SettingSection
    :icon="Stamp"
    :title="t('pages.imageProcess.watermarkSettings')"
    :description="t('pages.imageProcess.guide.categoryHints.watermark')"
  >
    <slot />
    <template v-if="active">
      <ProcessingField :preset="preset" field="watermark.watermarkType">
        <span :id="controlId('watermark-type')" class="text-sm font-semibold text-secondary">
          {{ t('pages.imageProcess.studio.watermarkType') }}
        </span>
        <div
          class="flex gap-1 rounded-lg border border-border-secondary p-1"
          role="group"
          :aria-labelledby="controlId('watermark-type')"
        >
          <CustomButton
            type="tab"
            class="px-2"
            :icon="Type"
            :text="t('pages.imageProcess.watermark.text')"
            :active="isText"
            @click="change({ watermarkType: 'text' })"
          />
          <CustomButton
            type="tab"
            class="px-2"
            :icon="ImageIcon"
            :text="t('pages.imageProcess.watermark.image')"
            :active="!isText"
            @click="change({ watermarkType: 'image' })"
          />
        </div>
      </ProcessingField>
      <ProcessingField v-if="isText" :preset="preset" field="watermark.watermarkText">
        <CustomInput
          :id="controlId('watermark-text')"
          :model-value="watermark.watermarkText"
          :title="t('pages.imageProcess.studio.watermarkText')"
          :placeholder="t('pages.imageProcess.studio.watermarkTextPlaceholder')"
          @update:model-value="change({ watermarkText: $event })"
        />
        <div class="flex flex-wrap gap-1">
          <button
            v-for="token in watermarkTokens"
            :key="token"
            type="button"
            class="cursor-pointer rounded-md bg-accent/10 px-2 py-1 font-mono text-xs text-accent hover:bg-accent/20 focus-visible:focus-ring"
            @click="insertToken(token)"
          >
            {{ token }}
          </button>
        </div>
      </ProcessingField>
      <ProcessingField v-else :preset="preset" field="watermark.watermarkImagePath">
        <FilePathInput
          :model-value="watermark.watermarkImagePath"
          accept="image/*"
          :title="t('pages.imageProcess.studio.watermarkImage')"
          :placeholder="t('pages.imageProcess.studio.watermarkImagePlaceholder')"
          @update:model-value="change({ watermarkImagePath: $event })"
        />
      </ProcessingField>
      <ProcessingField :preset="preset" field="watermark.watermarkPosition" class="col-span-full">
        <span :id="controlId('watermark-position')" class="text-sm font-semibold text-secondary">
          {{ t('pages.imageProcess.studio.position') }}
        </span>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div
            class="grid aspect-4/3 w-40 shrink-0 grid-cols-3 grid-rows-3 gap-1 rounded-lg border border-border-secondary bg-bg-tertiary p-1"
            role="group"
            :aria-labelledby="controlId('watermark-position')"
            data-testid="processing-watermark-position"
          >
            <CustomButton
              v-for="position in watermarkPositions"
              :key="position"
              v-tooltip="formatWatermarkPosition(position, t)"
              type="tab"
              class="min-w-0 p-0"
              :aria-label="formatWatermarkPosition(position, t)"
              :active="watermark.watermarkPosition === position"
              @click="change({ watermarkPosition: position })"
            >
              <span class="h-2 w-2 rounded-full bg-current opacity-50 group-data-[active=true]:opacity-100" />
            </CustomButton>
          </div>
          <div class="flex min-w-[min(100%,180px)] flex-1 flex-col gap-1">
            <strong class="text-sm font-semibold text-main">
              {{ formatWatermarkPosition(watermark.watermarkPosition, t) }}
            </strong>
            <p class="text-xs leading-relaxed text-secondary">
              {{
                t(
                  watermark.isFullScreenWatermark
                    ? 'pages.imageProcess.studio.positionTiledHint'
                    : 'pages.imageProcess.studio.positionHint',
                )
              }}
            </p>
          </div>
        </div>
      </ProcessingField>
    </template>
  </SettingSection>

  <SettingSection
    v-if="active"
    :icon="Palette"
    :title="t('pages.imageProcess.studio.appearanceTitle')"
    :description="t('pages.imageProcess.studio.appearanceDescription')"
  >
    <template v-if="isText">
      <ProcessingField :preset="preset" field="watermark.watermarkFontSize">
        <CustomInput
          :model-value="watermark.watermarkFontSize"
          :model-modifiers="{ number: true }"
          type="number"
          min="0"
          :title="t('pages.imageProcess.watermark.fontSize')"
          :tips="t('pages.imageProcess.watermark.fontSizeHint')"
          placeholder="0"
          @update:model-value="change({ watermarkFontSize: $event })"
        />
      </ProcessingField>
      <ProcessingField :preset="preset" field="watermark.watermarkColor">
        <CustomInput
          :model-value="watermark.watermarkColor"
          :title="t('pages.imageProcess.studio.color')"
          :tips="t('pages.imageProcess.studio.colorHint')"
          placeholder="#CCCCCC73"
          input-class="pl-12 font-mono"
          @update:model-value="change({ watermarkColor: $event })"
        >
          <template #input-extra>
            <input
              :value="rgba.rgb"
              type="color"
              :aria-label="t('pages.imageProcess.studio.color')"
              class="absolute top-1/2 left-2 h-8 w-8 -translate-y-1/2 cursor-pointer rounded-md border border-border bg-transparent p-0.5 focus-visible:focus-ring"
              @input="setColor(($event.target as HTMLInputElement).value, rgba.alpha)"
            />
          </template>
        </CustomInput>
        <CustomRange
          :model-value="rgba.alpha"
          :title="t('pages.imageProcess.studio.opacity')"
          :min="0"
          :max="255"
          :show-value="formatOpacity(rgba.alpha)"
          @update:model-value="setColor(rgba.rgb, $event)"
        />
      </ProcessingField>
      <ProcessingField
        :preset="preset"
        field="watermark.watermarkFontPath"
        :unsupported="!preset && scope === 'provider'"
      >
        <FilePathInput
          :model-value="watermark.watermarkFontPath"
          accept=".ttf,.otf,.woff"
          :title="t('pages.imageProcess.studio.font')"
          :tips="t('pages.imageProcess.studio.fontHint')"
          :placeholder="t('pages.imageProcess.studio.fontPlaceholder')"
          @update:model-value="change({ watermarkFontPath: $event })"
        />
      </ProcessingField>
    </template>
    <ProcessingField
      v-else
      :preset="preset"
      field="watermark.watermarkImageOpacity"
      class="col-span-full"
      :inactive="Number(watermark.watermarkImageOpacity) > 0 ? '' : t('pages.imageProcess.studio.opacityZero')"
    >
      <CustomRange
        :model-value="watermark.watermarkImageOpacity"
        :title="t('pages.imageProcess.studio.opacity')"
        :min="0"
        :max="255"
        :step="1"
        :show-value="formatOpacity(watermark.watermarkImageOpacity)"
        min-label="0%"
        max-label="100%"
        @update:model-value="change({ watermarkImageOpacity: $event })"
      />
    </ProcessingField>
    <ProcessingField
      v-if="!isText || !(watermark.watermarkFontSize > 0)"
      :preset="preset"
      field="watermark.watermarkScaleRatio"
    >
      <CustomRange
        :model-value="watermark.watermarkScaleRatio"
        :title="t('pages.imageProcess.studio.size')"
        :min="0.01"
        :max="1"
        :step="0.01"
        :show-value="`${Math.round((watermark.watermarkScaleRatio || 0) * 100)}%`"
        :min-label="t('pages.imageProcess.studio.sizeMin')"
        :max-label="t('pages.imageProcess.studio.sizeMax')"
        @update:model-value="change({ watermarkScaleRatio: $event })"
      />
    </ProcessingField>
    <ProcessingField :preset="preset" field="watermark.watermarkDegree">
      <CustomRange
        :model-value="watermark.watermarkDegree"
        :title="t('pages.imageProcess.studio.angle')"
        :min="-360"
        :max="360"
        :step="1"
        :show-value="`${watermark.watermarkDegree}°`"
        min-label="-360°"
        max-label="360°"
        @update:model-value="change({ watermarkDegree: $event })"
      />
    </ProcessingField>
    <ProcessingField :preset="preset" field="watermark.isFullScreenWatermark" p1 class="col-span-full">
      <CustomSwitch
        :model-value="watermark.isFullScreenWatermark"
        :title="t('pages.imageProcess.studio.tile')"
        :description="t('pages.imageProcess.studio.tileHint')"
        small
        no-border
        @update:model-value="change({ isFullScreenWatermark: $event })"
      />
    </ProcessingField>
  </SettingSection>
</template>

<script setup lang="ts">
import { Image as ImageIcon, Palette, Stamp, Type } from '@lucide/vue'
import { computed, nextTick, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomInput from '@/components/common/CustomInput.vue'
import CustomRange from '@/components/common/CustomRange.vue'
import CustomSwitch from '@/components/common/CustomSwitch.vue'
import SettingSection from '@/components/common/SettingSection.vue'
import { useImageProcessContext } from '@/components/imageProcess/context'
import FilePathInput from '@/components/imageProcess/FilePathInput.vue'
import ProcessingField from '@/components/imageProcess/ProcessingField.vue'
import { vTooltip } from '@/directives/tooltip'
import { formatOpacity, formatWatermarkPosition, watermarkPositions } from '@/utils/imageProcessingPresentation'
import { type WatermarkAppearanceValues, watermarkTokens } from '@/utils/watermarkAppearance'

const { t } = useI18n()
const {
  watermark,
  active = true,
  preset = false,
} = defineProps<{ watermark: WatermarkAppearanceValues; active?: boolean; preset?: boolean }>()
const emit = defineEmits<{ change: [patch: Partial<WatermarkAppearanceValues>] }>()
function change(patch: Partial<WatermarkAppearanceValues>) {
  emit('change', patch)
}
const { scope } = useImageProcessContext()
const uid = useId()
const controlId = (field: string) => uid + '-' + field
const isText = computed(() => watermark.watermarkType === 'text')
async function insertToken(token: string) {
  const input = document.getElementById(controlId('watermark-text')) as HTMLInputElement | null
  if (!input) return
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  change({ watermarkText: input.value.slice(0, start) + token + input.value.slice(end) })
  await nextTick()
  input.focus()
  input.setSelectionRange(start + token.length, start + token.length)
}
// Resolve CSS colors (including older rgba settings) to the bytes used by the two pickers.
const rgba = computed(() => {
  const color = watermark.watermarkColor || '#CCCCCC73'
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.fillStyle = '#cccccc'
  ctx.fillStyle = color
  const normalized = ctx.fillStyle
  if (/^#[\da-f]{6}$/i.test(normalized)) return { rgb: normalized, alpha: 255 }
  const channels = normalized.match(/[\d.]+/g)
  if (normalized.startsWith('rgba') && channels?.length === 4)
    return {
      rgb:
        '#' +
        channels
          .slice(0, 3)
          .map(v => Number(v).toString(16).padStart(2, '0'))
          .join(''),
      alpha: Math.round(Number(channels[3]) * 255),
    }
  return { rgb: '#cccccc', alpha: 255 }
})
function setColor(rgb: string, alpha = 255) {
  change({ watermarkColor: (rgb + alpha.toString(16).padStart(2, '0')).toUpperCase() })
}
</script>
