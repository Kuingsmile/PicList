<template>
  <SettingSection :icon="Shuffle" :title="t(prefix + 'presets')" :description="t(prefix + 'presetsHint')" only-one-row>
    <ProcessingField field="watermark.watermarkPresets">
      <div v-if="!watermark.randomWatermark" class="flex flex-wrap items-end gap-2">
        <CustomInput
          v-model="name"
          class="min-w-0"
          :title="t(prefix + 'presetName')"
          :placeholder="defaultName"
          @keydown.enter.prevent="addPreset"
        />
        <CustomButton type="secondary" :icon="Plus" :text="t(prefix + 'savePreset')" @click="addPreset" />
      </div>
      <ul v-if="watermark.watermarkPresets.length" class="divide-y divide-border">
        <li
          v-for="(preset, index) in watermark.watermarkPresets"
          :key="index"
          class="flex flex-wrap items-center gap-2 py-2"
        >
          <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm text-main">
            <input
              type="checkbox"
              class="accent-accent"
              :checked="preset.enabled"
              @change="togglePreset(index, ($event.target as HTMLInputElement).checked)"
            />
            <span class="min-w-0 wrap-anywhere">{{ preset.name || t(prefix + preset.watermarkType) }}</span>
            <span class="shrink-0 text-xs text-secondary">{{ t(prefix + preset.watermarkType) }}</span>
          </label>
          <CustomButton
            v-for="action in [
              { label: t(prefix + 'loadPreset'), icon: FolderOpen, run: () => loadPreset(preset) },
              { label: t('common.edit'), icon: Pencil, run: () => editPreset(index) },
              { label: t(prefix + 'duplicatePreset'), icon: Copy, run: () => duplicatePreset(preset) },
            ]"
            :key="action.label"
            type="secondary"
            :icon="action.icon"
            :title="action.label"
            :aria-label="action.label"
            @click="action.run"
          />
          <CustomButton
            type="secondary"
            :icon="Trash2"
            :aria-label="t(prefix + 'removePreset', { name: preset.name })"
            @click="watermark.watermarkPresets = watermark.watermarkPresets.filter((_, i) => i !== index)"
          />
        </li>
      </ul>
      <p
        v-if="watermark.randomWatermark && !watermark.watermarkPresets.some(preset => preset.enabled)"
        class="text-sm text-secondary"
      >
        {{ t(prefix + 'noChecked') }}
      </p>
    </ProcessingField>
  </SettingSection>
  <CustomModal v-model:visible="editVisible" :title="t(prefix + 'editPreset')" width="48rem">
    <div v-if="editVisible" class="grid gap-4 p-4">
      <CustomInput v-model="draftName" :title="t(prefix + 'presetName')" :placeholder="defaultName" />
      <WatermarkAppearance :watermark="draft" preset @change="Object.assign(draft, $event)" />
    </div>
    <template #footer>
      <CustomButton type="secondary" :text="t('common.cancel')" @click="editVisible = false" />
      <CustomButton :text="t('common.save')" @click="saveEdit" />
    </template>
  </CustomModal>
</template>

<script setup lang="ts">
import { Copy, FolderOpen, Pencil, Plus, Shuffle, Trash2 } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomInput from '@/components/common/CustomInput.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import SettingSection from '@/components/common/SettingSection.vue'
import { useImageProcessContext } from '@/components/imageProcess/context'
import ProcessingField from '@/components/imageProcess/ProcessingField.vue'
import type { WatermarkPreset } from '@/utils/imageProcessingConfig'
import { makeWatermarkPreset, presetAppearance } from '@/utils/watermarkAppearance'

import WatermarkAppearance from './WatermarkAppearance.vue'

const { t } = useI18n()
const { form, scope, targetProvider, selectedConfigId } = useImageProcessContext()
const { watermark } = form
const prefix = 'pages.imageProcess.watermark.'
const name = ref('')
watch([scope, targetProvider, selectedConfigId], () => {
  name.value = ''
  editIndex.value = -1
})
const defaultName = computed(
  () =>
    (watermark.watermarkType === 'image'
      ? watermark.watermarkImagePath.split(/[\\/]/).pop()
      : watermark.watermarkText) || t(prefix + watermark.watermarkType),
)

function addPreset() {
  watermark.watermarkPresets = [
    ...watermark.watermarkPresets,
    makeWatermarkPreset(name.value.trim() || defaultName.value, true, watermark),
  ]
  name.value = ''
}
function loadPreset(preset: WatermarkPreset) {
  Object.assign(watermark, presetAppearance(preset))
  watermark.randomWatermark = false
}
function duplicatePreset(preset: WatermarkPreset) {
  watermark.watermarkPresets = [
    ...watermark.watermarkPresets,
    { ...preset, name: t(prefix + 'copyName', { name: preset.name }) },
  ]
}
const editIndex = ref(-1)
const draft = ref(presetAppearance({}))
const draftName = ref('')
const editVisible = computed({
  get: () => editIndex.value >= 0,
  set: (open: boolean) => {
    if (!open) editIndex.value = -1
  },
})
function editPreset(index: number) {
  const preset = watermark.watermarkPresets[index]
  draft.value = presetAppearance(preset)
  draftName.value = preset.name
  editIndex.value = index
}
function saveEdit() {
  watermark.watermarkPresets = watermark.watermarkPresets.map((preset, i) =>
    i === editIndex.value
      ? makeWatermarkPreset(draftName.value.trim() || preset.name, preset.enabled, draft.value)
      : preset,
  )
  editIndex.value = -1
}

function togglePreset(index: number, enabled: boolean) {
  watermark.watermarkPresets = watermark.watermarkPresets.map((preset, i) =>
    i === index ? { ...preset, enabled } : preset,
  )
}
</script>
