interface ILogger {
  success: (...msg: ILogArgvType[]) => void
  info: (...msg: ILogArgvType[]) => void
  error: (...msg: ILogArgvTypeWithError[]) => void
  warn: (...msg: ILogArgvType[]) => void
  debug: (...msg: ILogArgvType[]) => void
}
// common type
type Undefinable<T> = T | undefined

interface IManageError extends Error {
  code?: number
  param?: string
  stack?: string
  picbed?: string
}

type IPicBedMangeConfig = IStringKeyMap

interface ICreateBucketError {
  success: false
  stage: 'create' | 'public-access' | 'acl'
  error: string
}

type ICreateBucketResult = boolean | ICreateBucketError

interface IManageApiType {
  /**
   * get bucket list
   */
  getBucketListRecursively: (param?: IStringKeyMap) => Promise<import('../listing').ListingResult<'download'>>
  /**
   * get bucket list
   */
  getBucketListBackstage: (param?: IStringKeyMap) => Promise<import('../listing').ListingResult<'files'>>
  /**
   * get bucket list
   */
  getBucketList: (param?: IStringKeyMap) => Promise<import('../listing').ListingResult<'buckets'>>
  getBucketDomain: (param: IStringKeyMap) => Promise<any>
  /**
   * get bucket info
   */
  getBucketInfo: (param?: IStringKeyMap) => Promise<IStringKeyMap | IManageError>
  /**
   * create bucket
   */
  createBucket: (param?: IStringKeyMap) => Promise<ICreateBucketResult>
  /**
   * delete bucket
   */
  deleteBucket: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * get Operator list
   * specific for upyun
   */
  getOperatorList: (param?: IStringKeyMap) => Promise<string[] | IManageError>
  /**
   * add Operator
   * specific for upyun
   */
  addOperator: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * delete Operator
   * specific for upyun
   */
  deleteOperator: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * get bucket ACL policy
   */
  getBucketAclPolicy: (param?: IStringKeyMap) => Promise<IStringKeyMap | IManageError>
  /**
   * set bucket ACL policy
   */
  setBucketAclPolicy: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * get bucket file list
   */
  getBucketFileList: (param?: IStringKeyMap) => Promise<import('../listing').ListingResult<'files'>>
  /**
   * delete bucket file
   */
  deleteBucketFile: (param?: IStringKeyMap) => Promise<import('../deletion').DeleteResult>
  /**
   * delete folder
   */
  deleteBucketFolder: (param?: IStringKeyMap) => Promise<import('../deletion').DeleteResult>
  deleteBucketItems: (param: IStringKeyMap) => Promise<import('../deletion').DeleteResult>
  /**
   * rename bucket file
   */
  renameBucketFile: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * download bucket file
   */
  downloadBucketFile: (param: import('./transferTasks').DownloadBatch) => Promise<boolean>
  /**
   * copy or move between buckets
   */
  copyMoveBucketFile: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * create folder
   */
  createBucketFolder: (param?: IStringKeyMap) => Promise<boolean>
  /**
   * upload file
   */
  uploadBucketFile: (param: { fileArray: import('./transferTasks').UploadFile[] }) => Promise<boolean>
  /**
   * get presigned url
   */
  getPreSignedUrl: (param?: IStringKeyMap) => Promise<string>
}

/** PicList 存储管理功能配置文件类型定义 */
interface IManageConfigType {
  picBed: Record<string, any>
  settings: Record<string, any>
  [others: string]: any
}
interface IUrlImportFile {
  filePath: string
  fileName: string
  fileSize: number
}

interface IUrlImportFailure {
  url: string
  reason: 'http' | 'download' | 'request'
  statusCode?: number
}

interface IUrlImportResult {
  files: IUrlImportFile[]
  failures: IUrlImportFailure[]
}

type IUploadTask = import('./transferTasks').ManagementUploadTask
type IDownloadTask = import('./transferTasks').ManagementDownloadTask
