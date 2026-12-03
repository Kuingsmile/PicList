import dbChecker from '@core/datastore/dbChecker'
import { PicGo } from 'piclist'
import pkg from 'root/package.json'

import { executeBundledNpm } from './bundledNpm'
import { DesktopPluginHandler } from './pluginHandler'

let picgo: PicGo
let logger: PicGo['log']

export async function initPicGo(configFilePath: string): Promise<void> {
  dbChecker(configFilePath)
  const instance = await PicGo.create(configFilePath)
  instance.pluginHandler = new DesktopPluginHandler(instance, executeBundledNpm)
  instance.saveConfig({ debug: true, PICGO_ENV: 'GUI' })
  instance.GUI_VERSION = pkg.version
  picgo = instance
  logger = instance.log
}

export { picgo as default, logger }
