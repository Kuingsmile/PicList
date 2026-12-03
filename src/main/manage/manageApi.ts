import { randomUUID } from 'node:crypto'

import windowManager from 'apis/app/window/windowManager'

import { type BucketTextTarget, type BucketTextWrite, isBucketTextFile } from '#/bucketText'
import { getProviderCapabilities, isManageProvider, type ManageProvider } from '#/providerCapabilities'
import type { DownloadBatch, UploadFile } from '#/types/transferTasks'
import { ResourceCache } from '#/utils/resourceCache'
import { IWindowList } from '~/constants'
import API from '~/manage/apis/api'
import { formatError } from '~/manage/utils/common'
import { deletionError } from '~/manage/utils/deleteObjects'
import type { ManageLogger } from '~/manage/utils/logger'
import { isStrongETag } from '~/manage/utils/textEdit'

import {
  type DeleteResult,
  type DeleteTarget,
  emptyDeleteResult,
  failedDeletion,
  isWithinFolder,
  mergeDeleteResults,
} from '../../shared/deletion'
import { isListingRequest, listingChannels, type ListingData, type ListingRequest } from '../../shared/listing'
import { type ListingContext, runListingRequest } from './listingRequest'
import type { retryDownloadId } from './utils/downloadRetry'

const listingKinds = {
  getBucketList: 'buckets',
  getBucketFileList: 'files',
  getBucketListBackstage: 'files',
  getBucketListRecursively: 'download',
} as const

type ListingMethod = keyof typeof listingKinds
type MethodKind<M extends ListingMethod> = (typeof listingKinds)[M]

/** Bucket operations share a client and cancellation signal for one account snapshot. */
export class ManageApi implements IManageApiType {
  private readonly currentPicBedConfig: IPicBedMangeConfig

  get picBedName(): string | undefined {
    return this.currentPicBedConfig.picBedName
  }

  private get capabilities() {
    return getProviderCapabilities(this.currentPicBedConfig.picBedName, process.platform)
  }

  private readonly signedUrls = new ResourceCache<string>(512, () => 1)
  private readonly lifetime = new AbortController()
  private readonly accountVersion = randomUUID()
  private readonly pendingTextWrites = new Set<string>()
  private provider?: ReturnType<(typeof API)[keyof typeof API]>

  constructor(
    private readonly currentPicBed: string,
    config: IPicBedMangeConfig | undefined,
    private readonly logger: ManageLogger,
  ) {
    this.currentPicBedConfig = structuredClone(config ?? {})
  }

  get signal() {
    return this.lifetime.signal
  }

  async destroy() {
    this.lifetime.abort()
    this.signedUrls.clear()
    await this.provider?.then(
      client => 'destroy' in client && client.destroy(),
      () => {},
    )
  }

  getMsgParam(method: string) {
    return {
      class: 'ManageApi',
      method,
      picbedName: this.currentPicBedConfig?.picBedName,
    }
  }

  errorMsg(err: any, param: IStringKeyMap) {
    this.logger.error(formatError(err, param))
  }

  private configuredBaseDir(bucket: string): string {
    const config = this.currentPicBedConfig
    const buckets = JSON.parse(config.transformedConfig || '{}')
    return buckets[bucket]?.baseDir || config.baseDir || (bucket === 'local' ? '' : '/')
  }

  private readonly clientFactories = {
    aliyun: () =>
      API.AliyunApi(this.currentPicBedConfig.accessKeyId, this.currentPicBedConfig.accessKeySecret, this.logger),
    github: () =>
      API.GithubApi(
        this.currentPicBedConfig.token,
        this.currentPicBedConfig.githubUsername,
        this.currentPicBedConfig.proxy,
        this.logger,
      ),
    imgur: () =>
      API.ImgurApi(
        this.currentPicBedConfig.imgurUserName,
        this.currentPicBedConfig.accessToken,
        this.currentPicBedConfig.proxy,
        this.logger,
      ),
    local: () => API.LocalApi(this.logger, this.configuredBaseDir('local')),
    qiniu: () => API.QiniuApi(this.currentPicBedConfig.accessKey, this.currentPicBedConfig.secretKey, this.logger),
    smms: () => API.SmmsApi(this.currentPicBedConfig.token, this.logger),
    s3plist: () =>
      API.S3plistApi(
        this.currentPicBedConfig.accessKeyId,
        this.currentPicBedConfig.secretAccessKey,
        this.currentPicBedConfig.endpoint,
        this.currentPicBedConfig.sslEnabled,
        this.currentPicBedConfig.s3ForcePathStyle,
        this.currentPicBedConfig.proxy,
        this.logger,
        this.currentPicBedConfig.dogeCloudSupport || false,
        this.currentPicBedConfig.bucketName || '',
        this.currentPicBedConfig.region || '',
        this.currentPicBedConfig.customUrl || '',
      ),
    sftp: () =>
      API.SftpApi(
        this.currentPicBedConfig.host,
        this.currentPicBedConfig.port,
        this.currentPicBedConfig.username,
        this.currentPicBedConfig.password,
        this.currentPicBedConfig.privateKey,
        this.currentPicBedConfig.passphrase,
        this.currentPicBedConfig.fileMode,
        this.currentPicBedConfig.dirMode,
        this.logger,
        this.configuredBaseDir('sftp'),
      ),
    tcyun: () => API.TcyunApi(this.currentPicBedConfig.secretId, this.currentPicBedConfig.secretKey, this.logger),
    upyun: () =>
      API.UpyunApi(
        this.currentPicBedConfig.bucketName,
        this.currentPicBedConfig.operator,
        this.currentPicBedConfig.password,
        this.logger,
        this.currentPicBedConfig.antiLeechToken,
        this.currentPicBedConfig.expireTime,
      ),
    webdavplist: () =>
      API.WebdavplistApi(
        this.currentPicBedConfig.endpoint,
        this.currentPicBedConfig.username,
        this.currentPicBedConfig.password,
        this.currentPicBedConfig.sslEnabled,
        this.currentPicBedConfig.proxy,
        this.currentPicBedConfig.authType,
        this.logger,
        this.configuredBaseDir('webdav'),
      ),
  } satisfies Record<ManageProvider, () => unknown>

  async createClient() {
    this.lifetime.signal.throwIfAborted()
    const name = this.currentPicBedConfig.picBedName
    if (!isManageProvider(name)) throw new Error('Unsupported management provider')
    const factory = this.clientFactories[name]
    this.provider ??= factory().catch(error => {
      this.provider = undefined
      throw error
    })
    const client = await this.provider
    this.lifetime.signal.throwIfAborted()
    return client
  }

  private async executeWithClient<T>(
    supported: boolean,
    method: string,
    operation: (client: any) => Promise<T>,
    defaultValue: T,
    options: { rethrowErrors?: boolean } = {},
  ): Promise<T> {
    if (!supported) {
      return defaultValue
    }
    try {
      const client = await this.createClient()
      return await operation(client)
    } catch (error: any) {
      this.errorMsg(error, this.getMsgParam(method))
      if (options.rethrowErrors) throw error
      return defaultValue
    }
  }

  private async executeListing<M extends ListingMethod>(
    param: IStringKeyMap | undefined,
    method: M,
    operation: (
      params: IStringKeyMap,
      listing: ListingContext<MethodKind<M>>,
    ) => Promise<ListingData<MethodKind<M>> | void>,
  ) {
    const kind = listingKinds[method]
    const stream = method === 'getBucketListBackstage' || method === 'getBucketListRecursively'
    if (!isListingRequest(param) || param.accountId !== this.currentPicBed || param.kind !== kind) {
      throw new Error('Invalid listing request identity')
    }
    const { requestId, accountId, provider, bucketName, prefix } = param
    const request: ListingRequest<MethodKind<M>> = { requestId, accountId, provider, bucketName, prefix, kind }
    const window = stream ? windowManager.get(IWindowList.SETTING_WINDOW) : undefined
    return runListingRequest(
      request,
      async listing => {
        if (stream && (!window || window.webContents.isDestroyed())) throw new Error('Listing window is unavailable')
        if (provider !== this.currentPicBedConfig.picBedName) throw new Error('Listing account is unavailable')
        return operation(param, listing)
      },
      stream ? result => window?.webContents.send(listingChannels(kind).result, result) : undefined,
      error => this.errorMsg(error, this.getMsgParam(method)),
      { sender: window?.webContents, signal: this.signal },
    )
  }

  private async listFiles(
    param: IStringKeyMap,
    listing: ListingContext<'files'>,
    method: 'getBucketListBackstage' | 'getBucketFileList',
  ) {
    const client = await this.createClient()
    const { provider } = param
    const { canEditText } = this.capabilities
    const withEditTargets = (page: ListingData<'files'>) => {
      if (!canEditText) return page
      for (const item of page.fullList) {
        if (item.isDir || !isBucketTextFile(item.key)) continue
        const s3Tag = 'ETag' in item && typeof item.ETag === 'string' ? item.ETag : undefined
        const etag = 'etag' in item && typeof item.etag === 'string' ? item.etag : undefined
        const hash = 'hash' in item && typeof item.hash === 'string' ? item.hash : undefined
        if (
          (provider === 's3plist' &&
            (!('conditionalTextWrites' in client && client.conditionalTextWrites) ||
              !isStrongETag(s3Tag) ||
              item.key.split('/').some(part => part === '.' || part === '..'))) ||
          (provider === 'webdavplist' && (!etag || etag.startsWith('W/'))) ||
          (provider === 'github' && (!('mode' in item) || (item.mode !== '100644' && item.mode !== '100755')))
        )
          continue
        item.textTarget = {
          alias: param.accountId,
          accountVersion: this.accountVersion,
          bucketName: param.bucketName,
          region: param.bucketConfig?.Location,
          key: item.key,
          githubBranch: provider === 'github' ? param.customUrl : undefined,
          sha: item.sha,
          etag: s3Tag || etag || hash,
        } satisfies BucketTextTarget
      }
      return page
    }
    const context = { ...listing, publish: (page: ListingData<'files'>) => listing.publish(withEditTargets(page)) }
    if (method === 'getBucketListBackstage') return client.getBucketListBackstage(param, context)
    if (!('getBucketFileList' in client)) throw new Error('Unsupported listing operation')
    return withEditTargets(await client.getBucketFileList(param, context))
  }

  async getBucketList(param?: IStringKeyMap) {
    return this.executeListing(param, 'getBucketList', () => this.listBuckets())
  }

  private async listBuckets(): Promise<ListingData<'buckets'>> {
    const provider = this.currentPicBedConfig.picBedName
    if (!isManageProvider(provider)) throw new Error('Unsupported listing operation')
    const staticBuckets = {
      upyun: [{ Name: this.currentPicBedConfig.bucketName, Location: 'upyun', CreationDate: new Date().toISOString() }],
      smms: [{ Name: 'smms', Location: 'smms', CreationDate: new Date().toISOString() }],
      webdavplist: [{ Name: 'webdav', Location: 'webdav', CreationDate: new Date().toISOString() }],
      local: [{ Name: 'local', Location: 'local', CreationDate: new Date().toISOString() }],
      sftp: [{ Name: 'sftp', Location: 'sftp', CreationDate: new Date().toISOString() }],
    }

    const staticResult = staticBuckets[this.currentPicBedConfig.picBedName as keyof typeof staticBuckets]
    if (staticResult) return { fullList: staticResult, success: true }

    const client = await this.createClient()
    if (!('getBucketList' in client)) throw new Error('Unsupported listing operation')
    const result = await client.getBucketList()
    if (typeof result === 'string') throw new Error('Unsupported bucket listing')
    return Array.isArray(result) ? { fullList: result, success: true } : result
  }

  async getBucketInfo(param?: IStringKeyMap | undefined): Promise<IStringKeyMap | IManageError> {
    console.log(param)
    return {}
  }

  async getBucketDomain(param: IStringKeyMap): Promise<IStringKeyMap | IManageError> {
    if (!isManageProvider(this.currentPicBedConfig.picBedName)) return []
    const staticDomains = {
      upyun: [this.currentPicBedConfig.customUrl],
      smms: ['https://s.ee'],
      imgur: ['https://imgur.com'],
    }

    const staticResult = staticDomains[this.currentPicBedConfig.picBedName as keyof typeof staticDomains]
    if (staticResult) return staticResult

    const { domainMode } = this.capabilities
    return this.executeWithClient(
      domainMode === 'automatic' || domainMode === 'branch',
      'getBucketDomain',
      client => client.getBucketDomain(param),
      [],
    )
  }

  async createBucket(param?: IStringKeyMap): Promise<ICreateBucketResult> {
    return this.executeWithClient<ICreateBucketResult>(
      this.capabilities.canCreateBucket,
      'createBucket',
      client => client.createBucket(param!),
      false,
    )
  }

  async deleteBucket(_?: IStringKeyMap): Promise<boolean> {
    return false
  }

  async getOperatorList(_?: IStringKeyMap): Promise<string[] | IManageError> {
    return []
  }

  async addOperator(_?: IStringKeyMap): Promise<boolean> {
    return false
  }

  async deleteOperator(_?: IStringKeyMap): Promise<boolean> {
    return false
  }

  async getBucketAclPolicy(_?: IStringKeyMap): Promise<IStringKeyMap | IManageError> {
    return {}
  }

  async setBucketAclPolicy(param?: IStringKeyMap): Promise<boolean> {
    return this.executeWithClient(
      this.currentPicBedConfig.picBedName === 'qiniu',
      'setBucketAclPolicy',
      client => client.setBucketAclPolicy(param!),
      false,
    )
  }

  async getBucketListRecursively(param?: IStringKeyMap) {
    return this.executeListing(param, 'getBucketListRecursively', async (params, listing) => {
      const client = await this.createClient()
      if (!('getBucketListRecursively' in client)) throw new Error('Unsupported listing operation')
      return client.getBucketListRecursively(params, listing)
    })
  }

  /**
   * 后台更新bucket文件列表
   * @param param
   * @returns
   */
  async getBucketListBackstage(param?: IStringKeyMap) {
    return this.executeListing(param, 'getBucketListBackstage', (params, listing) =>
      this.listFiles(params, listing, 'getBucketListBackstage'),
    )
  }

  /**
   * 获取文件夹列表
   * 结果统一进行格式化 文件夹提取到最前
   * key: 完整路径
   * fileName: 文件名
   * formatedTime: 格式化时间
   * isDir: 是否是文件夹
   * fileSize: 文件大小
   **/
  async getBucketFileList(param?: IStringKeyMap) {
    return this.executeListing(param, 'getBucketFileList', (params, listing) =>
      this.listFiles(params, listing, 'getBucketFileList'),
    )
  }

  async deleteBucketFile(param?: IStringKeyMap): Promise<DeleteResult> {
    return this.deleteBucketItems({
      ...param,
      items: [{ key: param?.key, isDir: false, DeleteHash: param?.DeleteHash }],
    })
  }

  async deleteBucketFolder(param?: IStringKeyMap): Promise<DeleteResult> {
    return this.deleteBucketItems({ ...param, items: [{ key: param?.key, isDir: true }] })
  }

  async deleteBucketItems(param: IStringKeyMap): Promise<DeleteResult> {
    const targets = param.items as DeleteTarget[]
    if (
      !Array.isArray(targets) ||
      targets.some(item => typeof item?.key !== 'string' || !item.key || typeof item.isDir !== 'boolean')
    ) {
      throw new Error('Invalid deletion targets')
    }
    const uniqueTargets = [...new Map(targets.map(item => [`${item.isDir}:${item.key}`, item])).values()]
    const folders = uniqueTargets.filter(item => item.isDir)
    // A selected folder already covers selected descendants; do not delete them twice.
    const items = uniqueTargets.filter(
      item => !folders.some(parent => parent !== item && isWithinFolder(item.key, parent.key)),
    )
    const provider = this.currentPicBedConfig.picBedName
    if (!isManageProvider(provider)) return failedDeletion(items, 'Unsupported provider')
    let client: any
    try {
      client = await this.createClient()
    } catch (error) {
      return failedDeletion(items, deletionError(error))
    }
    const results: DeleteResult[] = []
    const cloud = this.capabilities.supportsBatchDelete
    const files = items.filter(item => !item.isDir)
    if (cloud && files.length > 0) {
      try {
        results.push(await client.deleteBucketFiles({ ...param, keys: files.map(item => item.key) }))
      } catch (error) {
        results.push(failedDeletion(files, deletionError(error)))
      }
    }
    for (const item of items.filter(item => item.isDir || !cloud)) {
      try {
        if (item.isDir && !this.capabilities.supportsFolders) {
          results.push(failedDeletion([item], 'Folder deletion is unsupported'))
          continue
        }
        const result = await client[item.isDir ? 'deleteBucketFolder' : 'deleteBucketFile']({ ...param, ...item })
        if (cloud) results.push(result)
        else if (result === true) {
          results.push({
            ...emptyDeleteResult(),
            ...(item.isDir ? { deletedFolders: [item.key] } : { deleted: [item.key] }),
          })
        } else results.push(failedDeletion([item]))
      } catch (error) {
        results.push(failedDeletion([item], deletionError(error)))
      }
    }
    return mergeDeleteResults(results)
  }

  async renameBucketFile(param?: IStringKeyMap): Promise<boolean> {
    return this.executeWithClient(
      this.capabilities.canRename,
      'renameBucketFile',
      client => client.renameBucketFile(param!),
      false,
    )
  }

  async downloadBucketFile(param: DownloadBatch & { [retryDownloadId]?: string }): Promise<boolean> {
    return this.executeWithClient(
      isManageProvider(this.currentPicBedConfig.picBedName),
      'downloadBucketFile',
      client =>
        client.downloadBucketFile({
          ...param,
          accountId: this.currentPicBed,
          provider: this.currentPicBedConfig.picBedName,
          signal: this.lifetime.signal,
        }),
      false,
    )
  }

  async copyMoveBucketFile(_?: IStringKeyMap): Promise<boolean> {
    return false
  }

  async createBucketFolder(param?: IStringKeyMap): Promise<boolean> {
    return this.executeWithClient(
      this.capabilities.supportsFolders,
      'createBucketFolder',
      client => client.createBucketFolder(param!),
      false,
    )
  }

  async uploadBucketFile(param: { fileArray: UploadFile[] }): Promise<boolean> {
    return this.executeWithClient(
      isManageProvider(this.currentPicBedConfig.picBedName),
      'uploadBucketFile',
      client => client.uploadBucketFile({ ...param, accountId: this.currentPicBed, signal: this.lifetime.signal }),
      false,
    )
  }

  async getTextRevision(target: BucketTextTarget): Promise<string | undefined> {
    const provider = this.currentPicBedConfig?.picBedName
    if (
      !target ||
      target.accountVersion !== this.accountVersion ||
      target.alias !== this.currentPicBed ||
      provider !== 'local' ||
      !this.capabilities.canEditText ||
      target.bucketName !== provider ||
      !isBucketTextFile(target.key)
    )
      return
    const client = await this.createClient()
    if ('getTextRevision' in client) return client.getTextRevision(target.key)
  }

  async saveBucketText(request: BucketTextWrite): Promise<boolean> {
    if (
      !request ||
      request.accountVersion !== this.accountVersion ||
      request.alias !== this.currentPicBed ||
      typeof request.bucketName !== 'string' ||
      !request.bucketName ||
      typeof request.original !== 'string' ||
      typeof request.content !== 'string' ||
      typeof request.key !== 'string' ||
      !isBucketTextFile(request.key)
    )
      return false
    const identity = JSON.stringify([request.bucketName, request.githubBranch, request.key])
    if (this.pendingTextWrites.has(identity)) return false
    this.pendingTextWrites.add(identity)
    try {
      const saved = await this.executeWithClient(
        this.capabilities.canEditText,
        'saveBucketText',
        client => client.saveBucketText(request),
        false,
      )
      if (saved) this.signedUrls.clear()
      return saved
    } finally {
      this.pendingTextWrites.delete(identity)
    }
  }

  async getFilePreview(key: string, request: Request, signal: AbortSignal): Promise<Response> {
    if (this.currentPicBedConfig?.picBedName !== 'sftp') throw new Error('Unsupported preview provider')
    const client = await this.createClient()
    if (!('getFilePreview' in client)) throw new Error('Unsupported preview provider')
    return client.getFilePreview(key, request, AbortSignal.any([this.lifetime.signal, signal, request.signal]))
  }

  async getPreSignedUrl(param?: IStringKeyMap): Promise<string> {
    return this.executeWithClient(
      this.capabilities.supportsPresignedUrl,
      'getPreSignedUrl',
      async client => {
        const provider = this.currentPicBedConfig.picBedName
        if (
          !param?.reuseSignedUrl ||
          provider === 'github' ||
          provider === 'webdavplist' ||
          this.currentPicBedConfig.dogeCloudSupport
        )
          return client.getPreSignedUrl(param!)
        const key = JSON.stringify([param.bucketName, param.region, param.key, param.customUrl, param.expires])
        const ttl = Math.min(300000, (Number(param.expires || 3600) - 30) * 1000)
        return this.signedUrls.get(key, this.lifetime.signal, ttl, async () => {
          const url = await client.getPreSignedUrl(param)
          if (!url || url === 'error') throw new Error('Unable to sign object URL')
          return url
        })
      },
      'error',
    )
  }
}
