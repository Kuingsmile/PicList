import './index.css'

import { createApp, watch } from 'vue'

import App from '@/App.vue'
import { uiScale } from '@/composables/useUiScale'
import { vTooltip } from '@/directives/tooltip'
import { applyLocale, i18n } from '@/i18n'
import router from '@/router'
import { getInitialLocale } from '#/utils/locale'

window.electron.setVisualZoomLevelLimits(1, 3)
watch(uiScale, percent => window.electron.setUiScale(Number(percent)), { immediate: true })

const app = createApp(App)
app.directive('tooltip', vTooltip)

router.beforeEach(async to => {
  if (to.meta.requiresManageStore) {
    const { managePinia } = await import('@/manage/stores/pinia')
    if (!app.config.globalProperties.$pinia) app.use(managePinia)
  }
})

async function mount() {
  await applyLocale(getInitialLocale(localStorage.getItem('currentLanguage'), navigator.language))
  app.use(i18n)
  app.use(router)
  app.mount('#app')
}

void mount()
