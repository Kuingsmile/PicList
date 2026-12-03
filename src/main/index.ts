import { appConfigPath } from '@core/datastore/dirs'
import { flushLocalLogs } from '@core/utils/localLogger'
import { JSONStore, StoreError } from '@piclist/store'
import { app, protocol } from 'electron'

import { initializeI18n } from '~/i18n'
import { handleProcessError, installProcessErrorHandlers } from '~/lifecycle/errorHandler'
import { SFTP_PREVIEW_SCHEME } from '~/manage/filePreviewProtocol'
import { configPaths } from '~/utils/configPaths'

function isGPUDisabled(configFilePath: string): boolean {
  try {
    return new JSONStore(configFilePath).get(configPaths.settings.isDisableGPU) === true
  } catch (error) {
    // dbChecker will back up the invalid config before PicGo opens it.
    if (error instanceof StoreError && error.code === 'INVALID_STORE') return false
    throw error
  }
}

async function failStartup(error: unknown) {
  handleProcessError(error)
  await flushLocalLogs()
  app.exit(1)
}

installProcessErrorHandlers()
if (app.requestSingleInstanceLock()) {
  try {
    protocol.registerSchemesAsPrivileged([
      { scheme: 'picgo', privileges: { secure: true, standard: true } },
      { scheme: 'theme', privileges: { standard: true, secure: true, supportFetchAPI: true } },
      {
        scheme: SFTP_PREVIEW_SCHEME,
        privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
      },
    ])
    // Profile resolution can queue translated diagnostics before the configured language is known.
    initializeI18n()
    const configFilePath = appConfigPath()
    if (isGPUDisabled(configFilePath)) app.disableHardwareAcceleration()
    if (process.platform === 'win32') app.setAppUserModelId('com.kuingsmile.piclist')
    if (process.env.XDG_CURRENT_DESKTOP?.includes('Unity')) process.env.XDG_CURRENT_DESKTOP = 'Unity'

    const { initPicGo } = await import('@core/picgo')
    await initPicGo(configFilePath)
    const { lifeCycle } = await import('~/lifecycle')
    // Electron emits ready after this ES module finishes evaluating. Install the
    // lifecycle handlers now and let launchApp await readiness independently.
    void lifeCycle.launchApp().catch(failStartup)
  } catch (error) {
    await failStartup(error)
  }
} else {
  app.quit()
}
