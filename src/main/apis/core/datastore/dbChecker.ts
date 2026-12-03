import { checkConfigFile } from '@core/datastore/configFile'
import { dataDir } from '@core/datastore/dirs'
import { JSONStore } from '@piclist/store'

import { recoverGallerySync } from '~/services/gallerySync/storage'

export default function dbChecker(configFilePath: string): void {
  if (process.type === 'renderer') return

  checkConfigFile(configFilePath)

  // Finish interrupted sync recovery before any store reads the gallery.
  recoverGallerySync(dataDir(), value => new JSONStore(configFilePath).set('settings.lastSyncTime', value))
}
