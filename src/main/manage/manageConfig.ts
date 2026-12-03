import { homedir } from 'node:os'
import path from 'node:path'

import { manageConfigPath } from '@core/datastore/dirs'
import fs from 'fs-extra'
import { get, has, set, toPath, unset } from 'lodash-es'

import ManageDB from '~/manage/datastore/db'
import { manageDbChecker } from '~/manage/datastore/dbChecker'
import { isInputConfigValid } from '~/manage/utils/common'
import { invalidateDogecloudTokens } from '~/manage/utils/dogeAPI'
import { ManageLogger } from '~/manage/utils/logger'

import { ClientRegistry } from './clientRegistry'
import { ManageApi } from './manageApi'
import { transferScheduler } from './transferScheduler'

/** Owns manage.json and retires clients whose account configuration changes. */
export class ManageConfig {
  private readonly configPath: string
  readonly baseDir: string
  private readonly logger: ManageLogger
  private readonly db: ManageDB
  private config: Partial<IManageConfigType>

  private readonly accounts = new ClientRegistry<ManageApi>()
  private closed = false
  private fileVersion?: string
  private refreshing?: Promise<void>

  constructor() {
    this.configPath = manageConfigPath() || path.join(homedir(), '.piclist', 'manage.json')
    if (path.extname(this.configPath).toUpperCase() !== '.JSON') {
      throw Error('The configuration file only supports JSON format.')
    }
    manageDbChecker(this.configPath)
    this.baseDir = path.dirname(this.configPath)
    fs.ensureFileSync(this.configPath)
    this.logger = new ManageLogger(this)
    this.db = new ManageDB(this.configPath, this.logger)
    this.config = this.db.read() as IManageConfigType
    this.configureTransfers()
  }

  forAccount(id: string): ManageApi {
    if (this.closed) throw new DOMException('Management clients are closed', 'AbortError')
    const config = this.getPicBedConfig(id)
    return this.accounts.get(id, config, () => new ManageApi(id, config, this.logger))
  }

  destroy(): Promise<void> {
    this.closed = true
    return this.accounts.destroy()
  }

  // Imports, sync and external editors can replace manage.json without going through saveConfig.
  refreshIfChanged(): Promise<void> {
    this.refreshing ??= fs.promises
      .stat(this.configPath, { bigint: true })
      .then(stat => {
        const version = `${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}`
        if (version !== this.fileVersion) {
          this.applyConfigUpdate(() => {
            this.config = this.db.read(true) as IManageConfigType
          })
          this.fileVersion = version
        }
      })
      .finally(() => {
        this.refreshing = undefined
      })
    return this.refreshing
  }

  private getPicBedConfig(picBedName: string): IPicBedMangeConfig | undefined {
    const accounts = this.getConfig<IManageConfigType['picBed']>('picBed')
    return accounts && Object.hasOwn(accounts, picBedName) ? accounts[picBedName] : undefined
  }

  getConfig<T>(name?: string): T {
    if (!name) {
      return this.config as unknown as T
    }
    return get(this.config, name)
  }

  saveConfig(config: IStringKeyMap): void {
    if (!isInputConfigValid(config)) {
      this.logger.warn('the format of config is invalid, please provide object')
      return
    }
    this.db.saveConfig(config)
    this.setConfig(config)
  }

  removeConfig(key: string, propName: string): void {
    if (!key || !propName) {
      return
    }
    this.db.unset(key, propName)
    this.unsetConfig(key, propName)
  }

  setConfig(config: IStringKeyMap): void {
    if (!isInputConfigValid(config)) {
      this.logger.warn('the format of config is invalid, please provide object')
      return
    }
    this.applyConfigUpdate(() => {
      Object.keys(config).forEach((name: string) => {
        set(this.config, name, config[name])
      })
    })
  }

  unsetConfig(key: string, propName: string): void {
    if (!key || !propName) return
    this.applyConfigUpdate(() => {
      if (!has(this.config, key)) return
      const target = this.getConfig<object>(key)
      if (!has(target, propName)) return
      const parts = Object.hasOwn(target, propName) ? [propName] : toPath(propName)
      const index = parts.at(-1)!
      const parent = parts.length === 1 ? target : get(target, parts.slice(0, -1))
      if (Array.isArray(parent) && /^(0|[1-9]\d*)$/.test(index) && Number(index) < parent.length) {
        parent.splice(Number(index), 1)
      } else {
        unset(target, parts)
      }
    })
  }

  private applyConfigUpdate(update: () => void): void {
    const previous = Object.entries(this.config.picBed || {})
      .filter(([, config]) => config?.picBedName === 's3plist' && config.dogeCloudSupport)
      .map(([name, config]) => ({ name, accessKey: config.accessKeyId, secretKey: config.secretAccessKey }))
    update()
    this.configureTransfers()
    this.accounts.reconcile(id => this.getPicBedConfig(id))
    for (const { name, accessKey, secretKey } of previous) {
      const current = this.getPicBedConfig(name)
      if (
        current?.picBedName !== 's3plist' ||
        !current.dogeCloudSupport ||
        current.accessKeyId !== accessKey ||
        current.secretAccessKey !== secretKey
      ) {
        invalidateDogecloudTokens(accessKey, secretKey)
      }
    }
  }

  private configureTransfers(): void {
    const settings = this.getConfig<Record<string, number>>('settings') || {}
    transferScheduler.configure({
      globalConcurrency: settings.uploadConcurrency,
      accountConcurrency: settings.uploadAccountConcurrency,
      memoryBytes: settings.uploadMemoryMB === undefined ? undefined : settings.uploadMemoryMB * 1024 * 1024,
      multipartConcurrency: settings.uploadMultipartConcurrency,
    })
  }
}
