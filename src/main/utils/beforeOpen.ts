import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { themesDir } from '@core/datastore/dirs'
import fs from 'fs-extra'

import { copyBundledResources } from '~/utils/copyBundledResources'

const dirname = path.dirname(fileURLToPath(import.meta.url))

async function beforeOpen() {
  await Promise.all([process.platform === 'darwin' ? resolveMacWorkFlow() : undefined, resolveCss()])
}

/**
 * macOS 右键菜单
 */
async function resolveMacWorkFlow() {
  const source = path
    .join(dirname, '../../resources', 'Upload pictures with PicList.workflow')
    .replace('app.asar', 'app.asar.unpacked')
  const destination = path.join(os.homedir(), 'Library/Services/Upload pictures with PicList.workflow')
  try {
    if (await fs.pathExists(source)) await copyBundledResources(source, destination)
  } catch {
    console.error('Failed to prepare the macOS upload workflow')
  }
}

async function resolveCss() {
  try {
    const source = path.join(dirname, '../../resources/theme').replace('app.asar', 'app.asar.unpacked')
    await copyBundledResources(source, themesDir())
  } catch {
    console.error('Failed to prepare bundled themes')
  }
}

export default beforeOpen
