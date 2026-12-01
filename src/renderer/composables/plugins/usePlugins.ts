import coerce from 'semver/functions/coerce'
import gt from 'semver/functions/gt'
import valid from 'semver/functions/valid'
import { computed, onBeforeMount, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import useConfirm from '@/composables/useConfirm'
import { usePicBed } from '@/composables/useGlobal'
import { getConfig, saveConfig } from '@/services/configService'
import { rendererIpc } from '@/services/rendererIpc'
import { configPaths } from '@/utils/configPaths'
import {
  HIDE_LOADING,
  INSTALL_PLUGIN,
  PICGO_CONFIG_PLUGIN,
  PICGO_HANDLE_PLUGIN_DONE,
  PICGO_HANDLE_PLUGIN_ING,
  PICGO_TOGGLE_PLUGIN,
  PLUGIN_LIST,
  UNINSTALL_SUCCESS,
  UPDATE_SUCCESS,
} from '#/constants/ipcChannels'
import { IRPCActionType } from '#/constants/rpcActions'

import { usePluginRegistry } from './usePluginRegistry'

function parsePluginVersion(version: string | number) {
  return valid(String(version)) ?? coerce(version, { includePrerelease: true })
}

export function usePlugins() {
  const { t } = useI18n()
  const { confirm } = useConfirm()
  const { updatePicBeds } = usePicBed()
  const pluginList = ref<IPicGoPlugin[]>([])

  const config = ref<any[]>([])

  const currentType = ref<'plugin' | 'uploader' | 'transformer'>('plugin')

  const configName = ref('')

  const dialogVisible = ref(false)

  const installedPluginNames = ref(new Set<string>())

  const loading = ref(true)

  const needReload = ref(false)

  const experimentalBundledNpm = ref(false)
  const registry = usePluginRegistry({ installedPluginNames })
  const { latestVersionMap, installingPlugins, queuePluginMetadata } = registry

  const availableUpdates = computed(() => {
    const updates = new Map<string, string>()
    for (const { fullName, version } of pluginList.value) {
      const latest = latestVersionMap[fullName]
      if (!latest) continue
      const candidate = parsePluginVersion(latest)
      const installed = parsePluginVersion(version)
      if (candidate && installed && gt(candidate, installed)) updates.set(fullName, latest)
    }
    return updates
  })
  async function saveBundledNpmSetting(enabled: boolean) {
    await saveConfig(configPaths.settings.experimentalBundledNpm, enabled)
  }

  function hideLoadingHandler(installName?: string) {
    loading.value = false
    if (installName) {
      installingPlugins.delete(installName)
      return
    }
    pluginList.value.forEach(item => {
      item.ing = false
    })
  }

  function picgoHandlePluginDoneHandler(fullName: string) {
    pluginList.value.forEach(item => {
      if (item.fullName === fullName || item.name === fullName) {
        item.ing = false
      }
    })
    loading.value = false
  }

  function pluginListHandler(list: IPicGoPlugin[]) {
    installedPluginNames.value = new Set(list.map(item => item.fullName))
    pluginList.value = list
    loading.value = false
    queuePluginMetadata(list)
  }

  function installPluginHandler({ success, body }: { success: boolean; body: string }) {
    loading.value = false
    installingPlugins.delete(body)
    if (success) {
      installedPluginNames.value.add(body)
      getPluginList()
      updatePicBeds()
    }
  }

  function updateSuccessHandler(plugin: string) {
    loading.value = false
    const item = pluginList.value.find(item => item.fullName === plugin)
    if (item) {
      item.ing = false
      item.hasInstall = true
    }
    updatePicBeds()
    handleReload()
    getPluginList()
  }

  function uninstallSuccessHandler(plugin: string) {
    loading.value = false
    pluginList.value = pluginList.value.filter(item => {
      if (item.fullName === plugin) {
        // restore Uploader & Transformer after uninstalling
        if (item.config.transformer.name) {
          handleRestoreState('transformer', item.config.transformer.name)
        }
        if (item.config.uploader.name) {
          handleRestoreState('uploader', item.config.uploader.name)
        }
        updatePicBeds()
      }
      return item.fullName !== plugin
    })
    installedPluginNames.value.delete(plugin)
  }

  function picgoConfigPluginHandler(
    _currentType: 'plugin' | 'transformer' | 'uploader',
    _configName: string,
    _config: any,
  ) {
    currentType.value = _currentType
    configName.value = _configName
    config.value = _config
    dialogVisible.value = true
  }

  function picgoHandlePluginIngHandler(fullName: string) {
    pluginList.value.forEach(item => {
      if (item.fullName === fullName || item.name === fullName) {
        item.ing = true
      }
    })
  }

  const picgoTogglePluginHandler = (fullName: string, enabled: boolean) => {
    const plugin = pluginList.value.find(item => item.fullName === fullName)
    if (plugin) {
      plugin.enabled = enabled
      updatePicBeds()
      needReload.value = true
    }
  }

  async function buildContextMenu(plugin: IPicGoPlugin) {
    rendererIpc.sendRPC(IRPCActionType.SHOW_PLUGIN_PAGE_MENU, plugin, availableUpdates.value.has(plugin.fullName))
  }

  function getPluginList() {
    rendererIpc.sendRPC(IRPCActionType.PLUGIN_GET_LIST)
  }

  async function installPlugin(item: IPicGoPlugin) {
    const { fullName } = item
    if (installingPlugins.has(fullName) || installedPluginNames.value.has(fullName)) return
    installingPlugins.add(fullName)
    try {
      if (!item.gui) {
        const proceed = await confirm({
          title: t('pages.plugin.cliOnlyTitle', { name: item.name }),
          message: t('pages.plugin.notGuiImplement'),
          type: 'warning',
          confirmButtonText: t('pages.plugin.install'),
          cancelButtonText: t('common.cancel'),
        })
        if (!proceed) {
          installingPlugins.delete(fullName)
          return
        }
      }
      rendererIpc.sendRPC(IRPCActionType.PLUGIN_INSTALL, fullName)
    } catch (error) {
      installingPlugins.delete(fullName)
      throw error
    }
  }

  function updatePlugin(item: IPicGoPlugin) {
    if (item.ing || !availableUpdates.value.has(item.fullName)) return
    item.ing = true
    rendererIpc.sendRPC(IRPCActionType.PLUGIN_UPDATE_ALL, [item.fullName])
  }

  function reloadApp() {
    rendererIpc.sendRPC(IRPCActionType.RELOAD_APP)
  }

  async function handleReload() {
    if (
      !(await saveConfig({
        needReload: true,
      }))
    )
      return
    needReload.value = true
    if ('Notification' in window) {
      const successNotification = new Notification(t('pages.plugin.updateSuccess'), {
        body: t('pages.plugin.needRestart'),
      })
      successNotification.onclick = () => {
        reloadApp()
      }
    }
  }

  async function handleRestoreState(item: string, name: string) {
    if (item === 'uploader') {
      const current = await getConfig(configPaths.picBed.current)
      if (current === name) {
        if (
          !(await saveConfig({
            [configPaths.picBed.current]: 'smms',
            [configPaths.picBed.uploader]: 'smms',
          }))
        )
          return
      }
    }
    if (item === 'transformer') {
      const current = await getConfig(configPaths.picBed.transformer)
      if (current === name) {
        if (
          !(await saveConfig({
            [configPaths.picBed.transformer]: 'path',
          }))
        )
          return
      }
    }
  }

  function goAwesomeList() {
    rendererIpc.sendRPC(IRPCActionType.OPEN_URL, 'https://github.com/PicGo/Awesome-PicGo')
  }

  function handleImportLocalPlugin() {
    rendererIpc.sendRPC(IRPCActionType.PLUGIN_IMPORT_LOCAL)
    loading.value = true
  }

  function handleUpdateAllPlugin() {
    const updates = pluginList.value.filter(item => !item.ing && availableUpdates.value.has(item.fullName))
    if (updates.length === 0) return
    updates.forEach(item => {
      item.ing = true
    })
    rendererIpc.sendRPC(
      IRPCActionType.PLUGIN_UPDATE_ALL,
      updates.map(item => item.fullName),
    )
  }
  let subscriptions: (() => void)[] = []
  onBeforeMount(async () => {
    subscriptions = [
      window.electron.ipcRendererOn(HIDE_LOADING, hideLoadingHandler),
      window.electron.ipcRendererOn(PICGO_HANDLE_PLUGIN_DONE, picgoHandlePluginDoneHandler),
      window.electron.ipcRendererOn(PLUGIN_LIST, pluginListHandler),
      window.electron.ipcRendererOn(INSTALL_PLUGIN, installPluginHandler),
      window.electron.ipcRendererOn(UPDATE_SUCCESS, updateSuccessHandler),
      window.electron.ipcRendererOn(UNINSTALL_SUCCESS, uninstallSuccessHandler),
      window.electron.ipcRendererOn(PICGO_CONFIG_PLUGIN, picgoConfigPluginHandler),
      window.electron.ipcRendererOn(PICGO_HANDLE_PLUGIN_ING, picgoHandlePluginIngHandler),
      window.electron.ipcRendererOn(PICGO_TOGGLE_PLUGIN, picgoTogglePluginHandler),
    ]
    getPluginList()
    needReload.value = (await getConfig<boolean>(configPaths.needReload)) || false
    experimentalBundledNpm.value = (await getConfig<boolean>(configPaths.settings.experimentalBundledNpm)) === true
  })
  onBeforeUnmount(() => {
    subscriptions.forEach(unsubscribe => unsubscribe())
  })
  return {
    ...registry,
    pluginList,
    config,
    currentType,
    configName,
    dialogVisible,
    loading,
    needReload,
    experimentalBundledNpm,
    saveBundledNpmSetting,
    availableUpdates,
    buildContextMenu,
    getPluginList,
    installPlugin,
    updatePlugin,
    reloadApp,
    goAwesomeList,
    handleImportLocalPlugin,
    handleUpdateAllPlugin,
  }
}
