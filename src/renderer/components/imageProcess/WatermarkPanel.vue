<template>
  <WatermarkAppearance
    :watermark="form.watermark"
    :active="form.watermark.isAddWatermark && !form.watermark.randomWatermark"
    @change="Object.assign(form.watermark, $event)"
  >
    <ProcessingField field="watermark.isAddWatermark" p1 class="col-span-full">
      <CustomSwitch
        v-model="form.watermark.isAddWatermark"
        :title="t('pages.imageProcess.guide.watermarkToggle')"
        :description="t('pages.imageProcess.studio.watermarkToggleHint')"
        small
        no-border
      />
    </ProcessingField>
    <ProcessingField v-if="form.watermark.isAddWatermark" field="watermark.randomWatermark" p1 class="col-span-full">
      <CustomSwitch
        v-model="form.watermark.randomWatermark"
        :title="t('pages.imageProcess.watermark.random')"
        :description="t('pages.imageProcess.watermark.randomHint')"
        small
        no-border
      />
    </ProcessingField>
  </WatermarkAppearance>
  <WatermarkPresets v-if="form.watermark.isAddWatermark" />
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import CustomSwitch from '@/components/common/CustomSwitch.vue'

import { useImageProcessContext } from './context'
import ProcessingField from './ProcessingField.vue'
import WatermarkAppearance from './WatermarkAppearance.vue'
import WatermarkPresets from './WatermarkPresets.vue'

const { t } = useI18n()
const { form } = useImageProcessContext()
</script>
