import { appConfigPath } from '@core/datastore/dirs'
import { flushLocalLogs } from '@core/utils/localLogger'
import { JSONStore, StoreError } from '@piclist/store'
import { app, protocol } from 'electron'

import { handleProcessError } from '~/lifecycle/errorHandler'
import { SFTP_PREVIEW_SCHEME } from '~/manage/filePreviewProtocol'
import { configPaths } from '~/utils/configPaths'

function isGPUDisabled(): boolean {
  try {
    return new JSONStore(appConfigPath()).get(configPaths.settings.isDisableGPU) === true
  } catch (error) {
    // dbChecker will back up the invalid config before PicGo opens it.
    if (error instanceof StoreError && error.code === 'INVALID_STORE') return false
    throw error
  }
}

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
    if (isGPUDisabled()) app.disableHardwareAcceleration()
    if (process.platform === 'win32') app.setAppUserModelId('com.kuingsmile.piclist')
    if (process.env.XDG_CURRENT_DESKTOP?.includes('Unity')) process.env.XDG_CURRENT_DESKTOP = 'Unity'

    const { initPicGo } = await import('@core/picgo')
    await initPicGo()
    // Some lifecycle dependencies read PicGo at import time. Install their event
    // handlers before Electron emits ready, then let launchApp wait for ready.
    const { lifeCycle } = await import('~/lifecycle')
    void lifeCycle.launchApp()
  } catch (error) {
    handleProcessError(error)
    await flushLocalLogs()
    app.exit(1)
  }
} else {
  app.quit()
}
