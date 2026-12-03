import path from 'node:path'

import { GalleryDB } from '@core/datastore'
import { appConfigPath, galleryDBPath } from '@core/datastore/dirs'
import type { IpcMainEvent } from 'electron'
import fs from 'fs-extra'

import { IToolboxItemCheckStatus, IToolboxItemType } from '#/constants/app'
import { t } from '~/i18n'
import { sendToolboxResWithType } from '~/ipc/routes/toolbox/utils'

export const checkFileMap: IToolboxCheckerMap<string> = {
  [IToolboxItemType.IS_CONFIG_FILE_BROKEN]: async (event: IpcMainEvent) => {
    const sendToolboxRes = sendToolboxResWithType(IToolboxItemType.IS_CONFIG_FILE_BROKEN)
    sendToolboxRes(event, {
      status: IToolboxItemCheckStatus.LOADING,
    })
    const configFilePath = appConfigPath()
    try {
      if (fs.existsSync(configFilePath)) {
        await fs.readJSON(configFilePath)
      }
      sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.SUCCESS,
        msg: t('main.toolbox.checkConfigFilePathTips', {
          path: configFilePath,
        }),
        value: configFilePath,
      })
    } catch (_e) {
      sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.ERROR,
        msg: t('main.toolbox.configFileBrokenTips'),
        value: path.dirname(configFilePath),
      })
    }
  },
  [IToolboxItemType.IS_GALLERY_FILE_BROKEN]: async event => {
    const sendToolboxRes = sendToolboxResWithType(IToolboxItemType.IS_GALLERY_FILE_BROKEN)
    sendToolboxRes(event, {
      status: IToolboxItemCheckStatus.LOADING,
    })
    const galleryDB = GalleryDB.getInstance()
    const filePath = galleryDBPath()
    if (galleryDB.errorList.length === 0) {
      sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.SUCCESS,
        msg: t('main.toolbox.checkGalleryFilePathTips', {
          path: filePath,
        }),
        value: path.dirname(filePath),
      })
    } else {
      sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.ERROR,
        msg: t('main.toolbox.galleryFileBrokenTips'),
        value: path.dirname(filePath),
      })
    }
  },
}

// Keep the damaged file so the user can still recover settings from it by hand.
function backupBrokenFile(type: string, filePath: string): IToolboxCheckRes {
  const backupPath = `${filePath}.broken-${Date.now()}.bak`
  try {
    if (fs.existsSync(filePath)) fs.moveSync(filePath, backupPath)
    return {
      type,
      status: IToolboxItemCheckStatus.SUCCESS,
      msg: t('main.toolbox.brokenFileBackedUpTips', { path: backupPath }),
      value: path.dirname(filePath),
    }
  } catch (_e) {
    return {
      type,
      status: IToolboxItemCheckStatus.ERROR,
      msg: t('main.toolbox.brokenFileBackupFailedTips', { path: filePath }),
      value: path.dirname(filePath),
    }
  }
}

export const fixFileMap: IToolboxFixMap<string> = {
  [IToolboxItemType.IS_CONFIG_FILE_BROKEN]: async () =>
    backupBrokenFile(IToolboxItemType.IS_CONFIG_FILE_BROKEN, appConfigPath()),
  [IToolboxItemType.IS_GALLERY_FILE_BROKEN]: async () =>
    backupBrokenFile(IToolboxItemType.IS_GALLERY_FILE_BROKEN, galleryDBPath()),
}
