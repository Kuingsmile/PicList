import './index.css'

import { createApp } from 'vue'

import App from '@/App.vue'
import { vTooltip } from '@/directives/tooltip'
import { applyLocale, i18n } from '@/i18n'
import router from '@/router'
import { getInitialLocale } from '#/utils/locale'

window.electron.setVisualZoomLevelLimits(1, 1)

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
