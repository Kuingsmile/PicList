import type { IBuildInCompressOptions, IBuildInWaterMarkOptions } from 'piclist'

export type manualPageOpenType = 'window' | 'browser'

type IPicGoPlugins = Record<`picgo-plugin-${string}`, boolean>

export interface IConfigStruct {
  picBed: {
    uploader: string
    current?: string
    secondUploader?: string
    secondUploaderId?: string
    secondUploaderConfig?: IStringKeyMap
    proxy?: string
    transformer?: string
    list: IPicBedType[]
    smms?: ISMMSConfig
    qiniu?: IQiniuConfig
    upyun?: IUpYunConfig
    tcyun?: ITcYunConfig
    github?: IGitHubConfig
    aliyun?: IAliYunConfig
    imgur?: IImgurConfig
    webdavplist?: IWebdavPlistConfig
    local?: ILocalConfig
    sftpplist?: ISftpPlistConfig
    lskyplist?: ILskyConfig
    'aws-s3-plist': IAwsS3PListUserConfig
    [others: string]: any
  }
  settings: {
    shortKey: Record<string, IShortKeyConfig>
    isAlwaysForceReload: boolean
    logLevel: string[]
    logPath: string
    logFileSizeLimit: number
    isAutoListenClipboard: boolean
    isListeningClipboard: boolean
    showUpdateTip: boolean
    miniWindowPosition: [number, number]
    miniWindowOntop: boolean
    mainWindowWidth: number
    mainWindowHeight: number
    isHideDock: boolean
    autoCloseMiniWindow: boolean
    autoCloseMainWindow: boolean
    isCustomMiniIcon: boolean
    customMiniIcon: string
    startMode: string
    trayClickAction: string
    autoRename: boolean
    deleteCloudFile: boolean
    server: IServerConfig
    localFileServer?: ILocalFileServerConfig
    serverKey: string
    serverMaxConcurrency: number
    serverUploadInterval: number
    pasteStyle: string
    aesPassword: string
    rename: boolean
    sync: ISyncConfig
    tempDirPath: string
    language: string
    customLink: string
    manualPageOpen: manualPageOpenType
    encodeOutputURL: boolean
    useShortUrl: boolean
    shortUrlServer: string
    c1nToken: string
    cfWorkerHost: string
    yourlsDomain: string
    yourlsSignature: string
    sinkDomain: string
    sinkToken: string
    isSilentNotice: boolean
    proxy: string
    registry: string
    experimentalBundledNpm?: boolean
    autoCopy: boolean
    deleteLocalFile: boolean
    uploadResultNotification: boolean
    uploadNotification: boolean
    useBuiltinClipboard: boolean
    autoStart: boolean
    autoImport: boolean
    autoImportPicBed: string[]
    galleryPicBedFilter: string[]
    enableSecondUploader?: boolean
    lastSyncTime?: number
    gallerySnapshotRetention?: number
    theme: string
    enableAdvancedAnimation: boolean
    isDisableGPU: boolean
  }
  needReload: boolean
  picgoPlugins: IPicGoPlugins
  uploader: IUploaderConfig
  scripts: {
    disabledList: string[]
    githubToken?: string
    githubUsername?: string
  }
  buildIn: {
    compress: IBuildInCompressOptions
    watermark: IBuildInWaterMarkOptions
    rename: {
      enable: boolean
      format: string
    }
    skipProcess: {
      skipProcessExtList: string
    }
    list: IBuildInListItem[]
  }
  debug: boolean
  PICGO_ENV: string
}

export const configPaths = {
  picBed: {
    current: 'picBed.current',
    uploader: 'picBed.uploader',
    secondUploader: 'picBed.secondUploader',
    secondUploaderId: 'picBed.secondUploaderId',
    secondUploaderConfig: 'picBed.secondUploaderConfig',
    proxy: 'picBed.proxy',
    transformer: 'picBed.transformer',
    list: 'picBed.list',
  },
  settings: {
    shortKey: {
      _path: 'settings.shortKey',
      'picgo:upload': 'settings.shortKey[picgo:upload]',
    },
    isAlwaysForceReload: 'settings.isAlwaysForceReload',
    logLevel: 'settings.logLevel',
    logPath: 'settings.logPath',
    logFileSizeLimit: 'settings.logFileSizeLimit',
    isAutoListenClipboard: 'settings.isAutoListenClipboard',
    isListeningClipboard: 'settings.isListeningClipboard',
    showUpdateTip: 'settings.showUpdateTip',
    miniWindowPosition: 'settings.miniWindowPosition',
    miniWindowOntop: 'settings.miniWindowOntop',
    isHideDock: 'settings.isHideDock',
    mainWindowWidth: 'settings.mainWindowWidth',
    mainWindowHeight: 'settings.mainWindowHeight',
    autoCloseMiniWindow: 'settings.autoCloseMiniWindow',
    autoCloseMainWindow: 'settings.autoCloseMainWindow',
    isCustomMiniIcon: 'settings.isCustomMiniIcon',
    customMiniIcon: 'settings.customMiniIcon',
    startMode: 'settings.startMode',
    trayClickAction: 'settings.trayClickAction',
    autoRename: 'settings.autoRename',
    deleteCloudFile: 'settings.deleteCloudFile',
    server: 'settings.server',
    localFileServer: 'settings.localFileServer',
    serverKey: 'settings.serverKey',
    serverMaxConcurrency: 'settings.serverMaxConcurrency',
    serverUploadInterval: 'settings.serverUploadInterval',
    pasteStyle: 'settings.pasteStyle',
    aesPassword: 'settings.aesPassword',
    rename: 'settings.rename',
    sync: 'settings.sync',
    tempDirPath: 'settings.tempDirPath',
    language: 'settings.language',
    customLink: 'settings.customLink',
    manualPageOpen: 'settings.manualPageOpen',
    encodeOutputURL: 'settings.encodeOutputURL',
    useShortUrl: 'settings.useShortUrl',
    shortUrlServer: 'settings.shortUrlServer',
    c1nToken: 'settings.c1nToken',
    cfWorkerHost: 'settings.cfWorkerHost',
    yourlsDomain: 'settings.yourlsDomain',
    yourlsSignature: 'settings.yourlsSignature',
    sinkDomain: 'settings.sinkDomain',
    sinkToken: 'settings.sinkToken',
    isSilentNotice: 'settings.isSilentNotice',
    proxy: 'settings.proxy',
    registry: 'settings.registry',
    experimentalBundledNpm: 'settings.experimentalBundledNpm',
    autoCopy: 'settings.autoCopy',
    deleteLocalFile: 'settings.deleteLocalFile',
    uploadResultNotification: 'settings.uploadResultNotification',
    uploadNotification: 'settings.uploadNotification',
    useBuiltinClipboard: 'settings.useBuiltinClipboard',
    autoStart: 'settings.autoStart',
    autoImport: 'settings.autoImport',
    autoImportPicBed: 'settings.autoImportPicBed',
    galleryPicBedFilter: 'settings.galleryPicBedFilter',
    enableSecondUploader: 'settings.enableSecondUploader',
    secondPicBedMode: 'settings.secondPicBedMode',
    lastSyncTime: 'settings.lastSyncTime',
    gallerySnapshotRetention: 'settings.gallerySnapshotRetention',
    theme: 'settings.theme',
    systemTheme: 'settings.systemTheme',
    enableAdvancedAnimation: 'settings.enableAdvancedAnimation',
    isDisableGPU: 'settings.isDisableGPU',
    enableCustomBgImg: 'settings.enableCustomBgImg',
    customBgImgPath: 'settings.customBgImgPath',
    customBgImgOpacity: 'settings.customBgImgOpacity',
    customBgImgBlur: 'settings.customBgImgBlur',
  },
  needReload: 'needReload',
  picgoPlugins: 'picgoPlugins',
  uploader: 'uploader',
  scripts: {
    disabledList: 'scripts.disabledList',
    githubToken: 'scripts.githubToken',
    githubUsername: 'scripts.githubUsername',
  },
  buildIn: {
    _name: 'buildIn',
    compress: 'buildIn.compress',
    watermark: 'buildIn.watermark',
    rename: 'buildIn.rename',
    skipProcess: 'buildIn.skipProcess',
    list: 'buildIn.list',
  },
  debug: 'debug',
  PICGO_ENV: 'PICGO_ENV',
}
