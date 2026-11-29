<template>
  <div class="relative flex h-full w-full items-center justify-center">
    <div class="relative z-1 flex h-full w-full flex-col items-center justify-start gap-4 rounded-xl border-none p-4">
      <!-- Header -->
      <div
        class="flex w-full items-center justify-between gap-4 rounded-2xl border border-border-secondary px-6 py-2 shadow-md max-md:items-stretch max-md:p-5"
      >
        <div class="flex flex-1 flex-wrap items-center gap-4 p-2">
          <Settings :size="24" class="text-accent" />

          <h1 class="m-0 text-2xl font-semibold tracking-tight text-main">
            {{ t('pages.settings.title') }}
          </h1>
        </div>

        <div class="flex gap-3">
          <CustomButton :text="t('pages.settings.docs')" type="secondary" :icon="BookOpen" @click="goConfigPage" />
        </div>
      </div>

      <!-- Tab Navigation -->
      <div
        class="flex w-full items-center justify-between gap-4 rounded-2xl border border-border-secondary px-6 py-2 shadow-md max-md:items-stretch max-md:p-5"
      >
        <CustomButton
          v-for="tab in tabs"
          :key="tab.id"
          :text="tab.label"
          :icon="tab.icon"
          :active="selectedTab.id === tab.id"
          :icon-size="18"
          type="tab"
          @click="tabClick(tab.id)"
        />
      </div>

      <!-- Settings Content -->
      <div
        :inert="!ready"
        :aria-busy="!ready"
        class="relative flex h-full w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border-secondary p-1 shadow-md"
      >
        <KeepAlive>
          <component :is="selectedTab.component" />
        </KeepAlive>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, CloudUpload, RefreshCw, RotateCcw, Server, Settings } from '@lucide/vue'
import { useStorage } from '@vueuse/core'
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import { provideSettings } from '@/composables/settings/useSettingsContext'
import { useSettingsState } from '@/composables/settings/useSettingsState'
import { getConfig } from '@/services/configService'
import { rendererIpc } from '@/services/rendererIpc'
import { configPaths } from '@/utils/configPaths'
import { II18nLanguage } from '#/constants/app'
import { IRPCActionType } from '#/constants/rpcActions'

defineOptions({
  name: 'SettingPage',
})

const { t } = useI18n()

const state = useSettingsState()
const { ready } = state
provideSettings(state)

const tabDefinitions = [
  {
    id: 'system',
    component: defineAsyncComponent(() => import('@/components/settings/SystemSettings.vue')),
    labelKey: 'pages.settings.system.title',
    icon: Settings,
  },
  {
    id: 'sync',
    component: defineAsyncComponent(() => import('@/components/settings/SyncSettings.vue')),
    labelKey: 'pages.settings.sync.title',
    icon: RotateCcw,
  },
  {
    id: 'upload',
    component: defineAsyncComponent(() => import('@/components/settings/UploadSettings.vue')),
    labelKey: 'pages.settings.upload.title',
    icon: CloudUpload,
  },
  {
    id: 'advanced',
    component: defineAsyncComponent(() => import('@/components/settings/AdvancedSettings.vue')),
    labelKey: 'pages.settings.advanced.title',
    icon: Server,
  },
  {
    id: 'update',
    component: defineAsyncComponent(() => import('@/components/settings/UpdateSettings.vue')),
    labelKey: 'pages.settings.update.title',
    icon: RefreshCw,
  },
] as const

type TabId = (typeof tabDefinitions)[number]['id']

const currentTab = useStorage<TabId>('settings-current-tab', tabDefinitions[0].id)

const selectedTab = computed(() => tabDefinitions.find(tab => tab.id === currentTab.value) ?? tabDefinitions[0])

const tabs = computed(() =>
  tabDefinitions.map(({ id, labelKey, icon }) => ({
    id,
    icon,
    label: t(labelKey),
  })),
)

function tabClick(tabId: TabId) {
  currentTab.value = tabId
}

async function goConfigPage() {
  const lang = (await getConfig(configPaths.settings.language)) ?? II18nLanguage.ZH_CN
  const localePath = lang === II18nLanguage.EN ? 'en/' : ''
  const url = `https://piclist.cn/${localePath}configure`

  rendererIpc.sendRPC(IRPCActionType.OPEN_URL, url)
}
</script>
