import { useStorage } from '@vueuse/core'
import { computed } from 'vue'

export const uiScaleOptions = [90, 95, 100, 105, 110, 115, 120, 125].map(percent => ({
  value: String(percent),
  label: `${percent}%`,
}))
const storedScale = useStorage('ui-font-scale', '100')
export const uiScale = computed({
  get: () => (uiScaleOptions.some(option => option.value === storedScale.value) ? storedScale.value : '100'),
  set: (value: string) => {
    storedScale.value = value
  },
})
