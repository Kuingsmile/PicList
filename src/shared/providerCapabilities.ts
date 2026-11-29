interface ConsoleContext {
  localManualUrl: string
  endpoint?: string
}

interface ProviderCapabilities {
  canCreateBucket: boolean
  canRename: boolean
  supportsFolders: boolean
  supportsBatchDelete: boolean
  supportsPresignedUrl: boolean
  supportsPaging: boolean
  domainMode: 'none' | 'automatic' | 'branch' | 'manual' | 'fixed'
  thumbnailStrategy: 'public' | 's3' | 'webdav' | 'local' | 'icon'
  filesystemKeys: boolean
  usesAccountBaseDir: boolean
  retryUrl: 'none' | 'custom' | 'source'
  consoleUrl: string | ((context: ConsoleContext) => string)
}

const defaults: ProviderCapabilities = {
  canCreateBucket: false,
  canRename: false,
  supportsFolders: false,
  supportsBatchDelete: false,
  supportsPresignedUrl: false,
  supportsPaging: false,
  domainMode: 'none',
  thumbnailStrategy: 'icon',
  filesystemKeys: false,
  usesAccountBaseDir: false,
  retryUrl: 'none',
  consoleUrl: '',
}

const objectStorage: ProviderCapabilities = {
  ...defaults,
  canCreateBucket: true,
  canRename: true,
  supportsFolders: true,
  supportsBatchDelete: true,
  supportsPresignedUrl: true,
  supportsPaging: true,
  domainMode: 'automatic',
  thumbnailStrategy: 'public',
}

const filesystem: ProviderCapabilities = {
  ...defaults,
  canRename: true,
  supportsFolders: true,
  domainMode: 'manual',
  filesystemKeys: true,
  usesAccountBaseDir: true,
}

export const PROVIDER_CAPABILITIES = {
  aliyun: { ...objectStorage, consoleUrl: 'https://oss.console.aliyun.com' },
  tcyun: { ...objectStorage, consoleUrl: 'https://console.cloud.tencent.com/cos' },
  qiniu: { ...objectStorage, retryUrl: 'custom', consoleUrl: 'https://portal.qiniu.com' },
  s3plist: {
    ...objectStorage,
    domainMode: 'manual',
    thumbnailStrategy: 's3',
    consoleUrl: 'https://aws.amazon.com/cn/s3/',
  },
  github: {
    ...defaults,
    supportsFolders: true,
    supportsPresignedUrl: true,
    supportsPaging: true,
    domainMode: 'branch',
    thumbnailStrategy: 'public',
    retryUrl: 'custom',
    consoleUrl: 'https://github.com',
  },
  upyun: {
    ...defaults,
    canRename: true,
    supportsFolders: true,
    supportsPaging: true,
    filesystemKeys: true,
    domainMode: 'fixed',
    thumbnailStrategy: 'public',
    retryUrl: 'custom',
    consoleUrl: 'https://console.upyun.com',
  },
  smms: {
    ...defaults,
    supportsPaging: true,
    domainMode: 'fixed',
    thumbnailStrategy: 'public',
    retryUrl: 'source',
    consoleUrl: 'https://s.ee',
  },
  imgur: {
    ...defaults,
    domainMode: 'fixed',
    thumbnailStrategy: 'public',
    retryUrl: 'source',
    consoleUrl: 'https://imgur.com',
  },
  local: { ...filesystem, thumbnailStrategy: 'local', consoleUrl: ({ localManualUrl }) => localManualUrl },
  sftp: { ...filesystem, consoleUrl: 'https://github.com/imba97/picgo-plugin-sftp-uploader' },
  webdavplist: {
    ...filesystem,
    supportsPresignedUrl: true,
    thumbnailStrategy: 'webdav',
    consoleUrl: ({ endpoint }) => {
      if (!endpoint) return 'https://baike.baidu.com/item/WebDAV/4610909'
      try {
        return new URL(endpoint).origin
      } catch {
        return endpoint
      }
    },
  },
} satisfies Record<string, ProviderCapabilities>

export type ManageProvider = keyof typeof PROVIDER_CAPABILITIES

export function isManageProvider(name: string): name is ManageProvider {
  return Object.hasOwn(PROVIDER_CAPABILITIES, name)
}

export function getProviderCapabilities(name: string): Readonly<ProviderCapabilities> {
  return isManageProvider(name) ? PROVIDER_CAPABILITIES[name] : defaults
}

// Gallery deletion uses uploader IDs, which include plugins and legacy names.
export const picBedsCanbeDeleted = [
  'aliyun',
  'alist',
  'alistplist',
  'aws-s3',
  'aws-s3-plist',
  'dogecloud',
  'github',
  'huaweicloud-uploader',
  'imgur',
  'local',
  'lskyplist',
  'piclist',
  'qiniu',
  'sftpplist',
  'smms',
  'tcyun',
  'upyun',
  'webdavplist',
]
