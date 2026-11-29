<template>
  <div
    :data-processing-field="field"
    class="relative flex min-w-0 flex-col rounded-lg border bg-bg-secondary shadow-sm transition-colors duration-fast"
    :class="[p1 ? 'p-1' : 'p-4', !preset && customized ? 'border-accent/60' : 'border-border']"
  >
    <fieldset class="m-0 flex min-w-0 flex-col gap-2 border-none p-0" :disabled="unsupported">
      <slot />
    </fieldset>
    <div
      v-if="!preset && (unsupported || inactive || showSources || customized || masked)"
      class="flex flex-col gap-2 text-xs"
      :class="p1 ? 'px-3 pb-2.5' : 'mt-3'"
    >
      <p v-if="unsupported" class="flex items-start gap-1.5 text-secondary">
        <Info :size="13" class="mt-px shrink-0" aria-hidden="true" />
        {{ t('pages.imageProcess.editor.globalOrConfigOnly') }}
      </p>
      <p v-else-if="inactive" class="flex items-start gap-1.5 leading-relaxed text-secondary">
        <Info :size="13" class="mt-px shrink-0" aria-hidden="true" />
        {{ inactive }}
      </p>
      <div v-if="!unsupported && (showSources || customized)" class="flex flex-wrap items-center gap-2">
        <SourceBadge v-if="showSources" :source="option.source" :label="sourceLabel(option.source)" />
        <span v-else class="font-medium text-accent">{{ t('pages.imageProcess.studio.customizedHere') }}</span>
        <button
          v-if="customized"
          type="button"
          data-action="inherit"
          class="ml-auto flex cursor-pointer items-center gap-1 rounded-sm font-medium text-accent hover:underline focus-visible:focus-ring"
          @click="inheritSetting(field)"
        >
          <Undo2 :size="12" aria-hidden="true" />{{ t('pages.imageProcess.design.restoreShared') }}
        </button>
      </div>
      <div
        v-if="masked"
        class="rounded-md bg-accent/5 p-2 leading-relaxed wrap-anywhere text-secondary"
        data-testid="processing-masked-value"
      >
        <p>
          {{
            t('pages.imageProcess.design.maskedValue', { value: finalValue, source: sourceLabel(finalOption.source) })
          }}
        </p>
        <button
          type="button"
          class="mt-1 flex cursor-pointer items-center gap-1 rounded-sm font-medium text-accent hover:underline focus-visible:focus-ring"
          @click="editScope(finalOption.source === 'default' ? 'global' : finalOption.source)"
        >
          {{ t('pages.imageProcess.design.editWinning') }} <ArrowRight :size="12" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, Info, Undo2 } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useImageProcessContext } from '@/components/imageProcess/context'
import SourceBadge from '@/components/imageProcess/SourceBadge.vue'
import type {
  ProcessingConfigSource,
  ProcessingGroup,
  ResolvedImageProcessingConfig,
  ResolvedProcessingOption,
} from '@/utils/imageProcessingConfig'
import { formatProcessingSource, formatProcessingValue } from '@/utils/imageProcessingPresentation'

defineSlots<{
  default?: () => unknown
}>()

const {
  field,
  unsupported = false,
  inactive = '',
} = defineProps<{
  field: string
  preset?: boolean
  p1?: boolean
  unsupported?: boolean
  inactive?: string
}>()
const { t } = useI18n()
const { scope, previewUploader, editingSettings, effectiveSettings, showSources, inheritSetting, editScope } =
  useImageProcessContext()

function optionIn(settings: ResolvedImageProcessingConfig) {
  const [group, key] = field.split('.')
  return (settings[group as ProcessingGroup] as Record<string, ResolvedProcessingOption>)[key]
}
const option = computed(() => optionIn(editingSettings.value))
const finalOption = computed(() => optionIn(effectiveSettings.value))
const customized = computed(() => !unsupported && scope.value !== 'global' && option.value.source === scope.value)
const masked = computed(() => !unsupported && finalOption.value.source !== option.value.source)
const finalValue = computed(() => formatProcessingValue(field.split('.')[1], finalOption.value.value, t))

function sourceLabel(source: ProcessingConfigSource) {
  return formatProcessingSource(source, previewUploader.value, t)
}
</script>
