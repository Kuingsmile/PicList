import { checkConfigFile } from '@core/datastore/configFile'

export function manageDbChecker(configFilePath: string): void {
  if (process.type === 'renderer') return
  checkConfigFile(configFilePath)
}
