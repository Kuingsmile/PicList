<template>
  <div role="gridcell" class="flex shrink-0 items-center gap-0.5">
    <button
      v-if="target.configId"
      v-tooltip="favoriteLabel"
      type="button"
      :aria-label="actionLabel(favoriteLabel)"
      :tabindex="active ? 0 : -1"
      :aria-pressed="favorite"
      :disabled="disabled || (!favorite && favoritesFull)"
      class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-all duration-fast focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-40"
      :class="
        favorite
          ? 'text-warning hover:bg-warning/10'
          : 'text-tertiary opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100 hover:bg-bg-secondary hover:text-warning focus-visible:opacity-100 [@media(hover:none)]:opacity-100'
      "
      @mousedown.prevent
      @click.stop="emit('favorite', $event)"
    >
      <StarIcon :size="14" :class="{ 'fill-current': favorite }" aria-hidden="true" />
    </button>
    <button
      v-tooltip="t('pages.upload.picbedPicker.editConfig')"
      type="button"
      :aria-label="actionLabel(t('pages.upload.picbedPicker.editConfig'))"
      :tabindex="active ? 0 : -1"
      :disabled="disabled"
      class="flex size-7 cursor-pointer items-center justify-center rounded-lg text-tertiary opacity-0 transition-all duration-fast group-focus-within/row:opacity-100 group-hover/row:opacity-100 hover:bg-bg-secondary hover:text-main focus-visible:opacity-100 focus-visible:focus-ring disabled:cursor-not-allowed [@media(hover:none)]:opacity-100"
      @mousedown.prevent
      @click.stop="emit('edit')"
    >
      <PencilIcon :size="13" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { PencilIcon, StarIcon } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { MAX_FAVORITE_PICBEDS } from '@/composables/useFavoritePicbeds'

const { target, favorite, favoritesFull, active, disabled } = defineProps<{
  target: IUploadTarget
  favorite: boolean
  favoritesFull: boolean
  active: boolean
  disabled: boolean
}>()
const emit = defineEmits<{ favorite: [event: MouseEvent]; edit: [] }>()
const { t } = useI18n()
const favoriteLabel = computed(() => {
  if (favorite) return t('pages.upload.picbedPicker.removeFavorite')
  if (favoritesFull) return t('pages.upload.picbedPicker.favoritesLimit', { max: MAX_FAVORITE_PICBEDS })
  return t('pages.upload.picbedPicker.addFavorite')
})
function actionLabel(action: string) {
  return `${action} — ${target.name} — ${target.configName}`
}
</script>
