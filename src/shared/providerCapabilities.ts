interface ConsoleContext {
  manualUrl: string
  language: string
  endpoint?: string
}

interface ProviderCapabilities {
  canCreateBucket: boolean
  canEditText: boolean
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
  canEditText: false,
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
  // Enable replacement only for APIs with a server-enforced revision precondition.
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
    canEditText: true,
    domainMode: 'manual',
    thumbnailStrategy: 's3',
    consoleUrl: ({ language }) => (language === 'en' ? 'https://aws.amazon.com/s3/' : 'https://aws.amazon.com/cn/s3/'),
  },
  github: {
    ...defaults,
    canEditText: true,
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
  local: { ...filesystem, thumbnailStrategy: 'local', consoleUrl: ({ manualUrl }) => manualUrl },
  sftp: { ...filesystem, consoleUrl: 'https://github.com/imba97/picgo-plugin-sftp-uploader' },
  webdavplist: {
    ...filesystem,
    canEditText: true,
    supportsPresignedUrl: true,
    thumbnailStrategy: 'webdav',
    consoleUrl: ({ endpoint, manualUrl }) => {
      if (!endpoint) return manualUrl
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

// The local editor needs Windows' exclusive file handle to update the original inode safely.
const windowsLocal = { ...PROVIDER_CAPABILITIES.local, canEditText: true }

export function getProviderCapabilities(name: string, platform?: string): Readonly<ProviderCapabilities> {
  if (name === 'local' && platform === 'win32') return windowsLocal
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
