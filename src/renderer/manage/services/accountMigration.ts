import { getConfig, saveConfig } from '@/manage/services/configService'
import { importedAccountAlias } from '@/manage/utils/accountAlias'
import { getConfig as getPicListConfig } from '@/services/configService'
import { getProviderCapabilities, type ManageProvider } from '#/providerCapabilities'
import { formatEndpoint } from '#/utils/url'

// Keep the legacy S3 importer first so the PicList variant wins an alias collision.
const uploaderProviders = {
  aliyun: 'aliyun',
  'aws-s3': 's3plist',
  'aws-s3-plist': 's3plist',
  github: 'github',
  imgur: 'imgur',
  local: 'local',
  qiniu: 'qiniu',
  sftpplist: 'sftp',
  smms: 'smms',
  tcyun: 'tcyun',
  upyun: 'upyun',
  webdavplist: 'webdavplist',
} satisfies Record<string, ManageProvider>

export async function importUploaderAccounts(existing: IStringKeyMap): Promise<boolean> {
  if (!(await getPicListConfig<boolean>('settings.autoImport'))) return false
  const setting = await getPicListConfig<string | string[]>('settings.autoImportPicBed')
  const enabled = new Set(Array.isArray(setting) ? setting : setting ? [setting] : [])
  const configs = await getPicListConfig<Record<string, { configList?: IUploaderConfigListItem[] }>>('uploader')
  const imported: IStringKeyMap = {}
  for (const [type, provider] of Object.entries(uploaderProviders)) {
    const list = configs?.[type]?.configList
    if (!enabled.has(type) || !Array.isArray(list)) continue
    const prefix = provider === 'webdavplist' ? 'webdav' : provider
    for (const config of list) {
      const name = String(config._configName ?? 'Default')
      if (Object.hasOwn(existing, `${prefix}-${name}-imp`)) continue
      const alias = importedAccountAlias(prefix, name)
      if (Object.hasOwn(existing, alias)) continue
      const account = convertAccount(config, provider, alias)
      if (account) imported[alias] = account
    }
  }
  if (!Object.keys(imported).length) return false
  // Saved manager records take precedence over automatic imports.
  return saveConfig('picBed', { ...imported, ...(await getConfig<IStringKeyMap>('picBed')) })
}

function convertAccount(
  config: IUploaderConfigListItem,
  provider: ManageProvider,
  alias: string,
): IStringKeyMap | undefined {
  const commonConfig = {
    alias,
    picBedName: provider,
    ...(getProviderCapabilities(provider).supportsPaging ? { paging: true } : {}),
  }
  switch (provider) {
    case 'smms':
      if (!config.token) return
      return {
        ...commonConfig,
        token: config.token,
      }
    case 'aliyun':
      if (!config.accessKeyId || !config.accessKeySecret) return
      return {
        ...commonConfig,
        accessKeyId: config.accessKeyId,
        accessKeySecret: config.accessKeySecret,
        bucketName: '',
        baseDir: '/',
        itemsPerPage: 50,
        isAutoCustomUrl: !config.customUrl,
        transformedConfig: JSON.stringify(
          config.customUrl
            ? {
                [config.bucket]: {
                  customUrl: config.customUrl,
                },
              }
            : {},
        ),
      }
    case 'qiniu':
      if (!config.accessKey || !config.secretKey) return
      return {
        ...commonConfig,
        accessKey: config.accessKey,
        secretKey: config.secretKey,
        bucketName: '',
        baseDir: '/',
        isAutoCustomUrl: false,
        transformedConfig: JSON.stringify({ [config.bucket]: { customUrl: config.url } }),
        itemsPerPage: 50,
      }
    case 'tcyun':
      if (!config.secretId || !config.secretKey || config.version === 'v4') return
      return {
        ...commonConfig,
        secretId: config.secretId,
        secretKey: config.secretKey,
        bucketName: '',
        baseDir: '/',
        appId: config.appId,
        isAutoCustomUrl: !config.customUrl,
        transformedConfig: JSON.stringify(
          config.customUrl
            ? {
                [config.bucket]: {
                  customUrl: config.customUrl,
                },
              }
            : {},
        ),
        itemsPerPage: 50,
      }
    case 'github':
      if (!config.token || typeof config.repo !== 'string') return
      return {
        ...commonConfig,
        token: config.token,
        githubUsername: config.repo.split('/')[0],
        customUrl: '',
        proxy: '',
        itemsPerPage: 50,
      }
    case 'upyun':
      if (!config.operator || !config.password) return
      return {
        ...commonConfig,
        operator: config.operator,
        password: config.password,
        bucketName: config.bucket,
        antiLeechToken: config.antiLeechToken,
        expireTime: config.expireTime,
        baseDir: '/',
        customUrl: config.url,
        transformedConfig: JSON.stringify({
          [config.bucket]: {
            customUrl: config.url,
            baseDir: '/',
            area: '',
            operator: config.operator,
            password: config.password,
          },
        }),
        itemsPerPage: 50,
      }
    case 'webdavplist':
      if (!config.host) return
      return {
        ...commonConfig,
        endpoint: formatEndpoint(config.host, config.sslEnabled),
        username: config.username,
        password: config.password,
        bucketName: 'webdav',
        baseDir: config.path || '/',
        webPath: config.webpath || '',
        customUrl: config.customUrl || '',
        sslEnabled: !!config.sslEnabled,
        authType: config.authType || 'basic',
        proxy: '',
        transformedConfig: JSON.stringify({
          webdav: {
            operator: '',
            password: config.password,
            baseDir: config.path || '/',
            customUrl: config.customUrl || '',
            area: '',
          },
        }),
      }
    case 'local':
      if (!config.path) return
      return {
        ...commonConfig,
        baseDir: config.path,
        webPath: config.webpath || '',
        customUrl: config.customUrl || '',
        transformedConfig: JSON.stringify({
          local: {
            customUrl: config.customUrl || '',
            baseDir: config.path,
            webPath: config.webpath || '',
          },
        }),
      }
    case 'sftp':
      if (!config.host) return
      return {
        ...commonConfig,
        host: config.host,
        port: config.port || 22,
        username: config.username,
        password: config.password,
        privateKey: config.privateKey,
        passphrase: config.passphrase,
        baseDir: config.uploadPath || '/',
        webPath: config.webPath || '',
        customUrl: config.customUrl || '',
        fileMode: config.fileMode || '0664',
        dirMode: config.dirMode || '0775',
        transformedConfig: JSON.stringify({
          sftp: {
            host: config.host,
            port: config.port || 22,
            username: config.username,
            password: config.password,
            privateKey: config.privateKey,
            passphrase: config.passphrase,
            baseDir: config.uploadPath || '/',
            webPath: config.webPath || '',
            customUrl: config.customUrl || '',
            fileMode: config.fileMode || '0664',
            dirMode: config.dirMode || '0775',
          },
        }),
      }
    case 's3plist':
      if (!config.accessKeyID || !config.secretAccessKey) return
      return {
        ...commonConfig,
        accessKeyId: config.accessKeyID,
        secretAccessKey: config.secretAccessKey,
        endpoint: config.endpoint || '',
        region: config.region || '',
        customUrl: config.urlPrefix || '',
        bucketName: '',
        baseDir: '/',
        itemsPerPage: 50,
        proxy: '',
        sslEnabled: config.endpoint ? config.endpoint.startsWith('https') : false,
        aclForUpload: config.acl || 'auto',
        s3ForcePathStyle: config.pathStyleAccess,
        dogeCloudSupport: false,
        transformedConfig: JSON.stringify(
          config.urlPrefix
            ? {
                [config.bucketName]: {
                  customUrl: config.urlPrefix,
                },
              }
            : {},
        ),
      }
    case 'imgur':
      if (!config.username || !config.accessToken) return
      return {
        ...commonConfig,
        imgurUserName: config.username,
        accessToken: config.accessToken,
        proxy: '',
      }
    default:
      return
  }
}
