import { webcrypto } from 'node:crypto'

import picgo from '@core/picgo'
import logger from '@core/picgo/logger'
import { uploadClipboardFiles } from 'apis/app/uploader/apis'

import { readEncodedClipboard } from '~/utils/clipboard'
import { configPaths } from '~/utils/configPaths'

type ClipboardState = { kind: 'empty'; value: null } | { kind: 'image' | 'path'; value: string }

class ClipboardWatcher {
  private timer: NodeJS.Timeout | null = null

  get enabled() {
    return this.timer !== null
  }

  setEnabled(enabled: boolean) {
    if (picgo.getConfig(configPaths.settings.isListeningClipboard) !== enabled) {
      picgo.saveConfig({ [configPaths.settings.isListeningClipboard]: enabled })
    }
    if (enabled === this.enabled) return
    if (!enabled) return this.stop()
    let previous: ClipboardState | undefined
    let reading = false
    const poll = async () => {
      if (reading) return
      reading = true
      try {
        const current = await this.getClipboardState()
        if (this.timer !== timer) return
        if (
          previous &&
          current.kind !== 'empty' &&
          (current.kind !== previous.kind || current.value !== previous.value)
        ) {
          logger.info('clipboard changed')
          void uploadClipboardFiles()
        }
        previous = current
      } catch (error) {
        logger.warn(`Failed to read clipboard: ${error}`)
      } finally {
        reading = false
      }
    }
    const timer = setInterval(poll, 1000)
    this.timer = timer
    void poll()
    logger.info('Start to watch clipboard')
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
      logger.info('Stop to watch clipboard')
    }
  }

  private async getClipboardState(): Promise<ClipboardState> {
    const { filePath, image } = await readEncodedClipboard()
    if (filePath) return { kind: 'path', value: filePath }
    if (!image) return { kind: 'empty', value: null }
    const digest = await webcrypto.subtle.digest('SHA-256', await image.arrayBuffer())
    return { kind: 'image', value: Buffer.from(digest).toString('hex') }
  }
}

export default new ClipboardWatcher()
