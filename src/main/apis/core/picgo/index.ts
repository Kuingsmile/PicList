import dbChecker from '@core/datastore/dbChecker'
import { appConfigPath } from '@core/datastore/dirs'
import { PicGo } from 'piclist'
import pkg from 'root/package.json'

import { executeBundledNpm } from './bundledNpm'
import { DesktopPluginHandler } from './pluginHandler'

let picgo: PicGo

export async function initPicGo(): Promise<void> {
  dbChecker()
  const instance = await PicGo.create(appConfigPath())
  instance.pluginHandler = new DesktopPluginHandler(instance, executeBundledNpm)
  instance.saveConfig({ debug: true, PICGO_ENV: 'GUI' })
  instance.GUI_VERSION = pkg.version
  picgo = instance
}

export { picgo as default }
