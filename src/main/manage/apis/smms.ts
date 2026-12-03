import { Agent } from 'node:https'
import path from 'node:path'

import axios, { AxiosInstance } from 'axios'
import FormData from 'form-data'
import fs from 'fs-extra'

import type { ListingData } from '#/listing'
import type { DownloadFile } from '#/types/transferTasks'
import UpDownTaskQueue from '~/manage/datastore/upDownTaskQueue'
import type { ListingContext } from '~/manage/listingRequest'
import { TransferError } from '~/manage/transferScheduler'
import { getFileMimeType, gotUpload, isUploadResponseObject, isUploadResponseString } from '~/manage/utils/common'
import { type ManagedDownloadBatch, scheduleHttpDownloads } from '~/manage/utils/downloadBatch'
import { ManageLogger } from '~/manage/utils/logger'
import { scheduleUploadBatch, type UploadBatch } from '~/manage/utils/uploadFile'
import { isImage } from '~/utils/filesystem'

const FILE_HISTORY_PAGE_SIZE = 30

interface ImageEntry {
  path: string
  filename: string
  storename: string
  size: number
  created_at: number
  hash: string
  url: string
}

class SmmsApi {
  baseUrl = 'https://s.ee/api/v1'
  token: string
  axiosInstance: AxiosInstance
  logger: ManageLogger
  timeout = 30000

  constructor(token: string, logger: ManageLogger) {
    this.token = token
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: this.timeout,
      headers: {
        Authorization: this.token,
      },
      httpsAgent: new Agent({
        keepAlive: true,
        timeout: this.timeout,
      }),
    })
    this.logger = logger
  }

  formatFile(item: ImageEntry) {
    return {
      ...item,
      Key: item.path,
      key: item.path,
      fileName: item.filename,
      fileSize: item.size,
      formatedTime: new Date(item.created_at * 1000).toLocaleString(),
      isDir: false as const,
      checked: false,
      match: false,
      isImage: isImage(item.storename),
      sha: item.hash,
      downloadUrl: item.url,
    }
  }

  private hasMoreFiles({ data, CurrentPage, TotalPages }: IStringKeyMap): boolean {
    if (data.length === 0) return false

    // Keep legacy SM.MS counters when available, including numeric strings.
    const currentPage = Number(CurrentPage)
    const totalPages = Number(TotalPages)
    if (Number.isInteger(currentPage) && currentPage > 0 && Number.isInteger(totalPages) && totalPages > 0) {
      return currentPage < totalPages
    }

    // S.EE omits counters; a full page requires checking the following page.
    return data.length >= FILE_HISTORY_PAGE_SIZE
  }

  async getBucketListBackstage(_configMap: IStringKeyMap, listing: ListingContext<'files'>): Promise<void> {
    let marker = 1
    let res: any
    const result: ListingData<'files'> = {
      fullList: [],
      success: false,
      finished: false,
    }
    do {
      res = await listing.wait(() =>
        this.axiosInstance('/files', {
          method: 'GET',
          signal: listing.signal,
          params: {
            page: marker,
          },
        }),
      )
      if (res && res.status === 200 && res.data && res.data.success) {
        if (res.data.data.length === 0) {
          result.success = true
          result.finished = true
          await listing.publish(result)
          result.fullList = []
          return
        } else {
          res.data.data.forEach((item: ImageEntry) => {
            result.fullList.push(this.formatFile(item))
          })
          await listing.publish(result)
          result.fullList = []
        }
      } else {
        result.finished = true
        await listing.publish(result)
        result.fullList = []
        return
      }
      marker++
    } while (!listing.signal.aborted && this.hasMoreFiles(res.data))
    result.success = !listing.signal.aborted
    result.finished = true
    await listing.publish(result)
    result.fullList = []
  }

  /**
   * 获取文件列表
   * @param {Object} configMap
   * configMap = {
   *  bucketName: string,
   *  bucketConfig: {
   *   Location: string
   * },
   *  paging: boolean,
   *  prefix: string,
   *  marker: string,
   *  itemsPerPage: number,
   *  customUrl: string
   * }
   */
  async getBucketFileList(
    { currentPage }: IStringKeyMap,
    listing: ListingContext<'files'>,
  ): Promise<ListingData<'files'>> {
    const requestedPage = Number(currentPage)
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
    const result: ListingData<'files'> = {
      fullList: [],
      isTruncated: false,
      nextMarker: '',
      success: false,
    }
    const res = await listing.wait(() =>
      this.axiosInstance('/files', {
        method: 'GET',
        signal: listing.signal,
        params: {
          page,
        },
      }),
    )
    if (res?.status !== 200 || !res?.data?.success) return result

    if (res.data.data.length === 0) return { ...result, success: true }

    res.data.data.forEach((item: ImageEntry) => {
      result.fullList.push(this.formatFile(item))
    })
    return {
      ...result,
      isTruncated: this.hasMoreFiles(res.data),
      nextMarker: page + 1,
      success: true,
    }
  }

  /**
   * 删除文件
   * @param configMap
   * configMap = {
   * bucketName: string,
   * region: string,
   * key: string,
   * DeleteHash: string
   * }
   */
  async deleteBucketFile({ DeleteHash }: IStringKeyMap): Promise<boolean> {
    const res = await this.axiosInstance(`/file/delete/${DeleteHash}`, {
      method: 'GET',
      params: {
        hash: DeleteHash,
        format: 'json',
      },
    })
    return res?.status === 200 && res?.data?.success
  }

  /**
   * 上传文件
   * @param configMap
   */
  async uploadBucketFile(configMap: UploadBatch): Promise<boolean> {
    const instance = UpDownTaskQueue.getInstance()
    return scheduleUploadBatch(
      configMap,
      { provider: 'smms', account: [this.baseUrl, this.token] },
      async (file, { id, signal }) => {
        const { fileName, filePath } = file
        const result = await gotUpload(instance, id, {
          prepare: () => {
            const form = new FormData()
            form.append('format', 'json')
            const headers = { ...form.getHeaders(), Authorization: this.token }
            const fileOptions = { filename: path.basename(fileName), contentType: getFileMimeType(fileName) }
            const source = fs.createReadStream(filePath)
            form.append('smfile', source, fileOptions)
            return { url: `${this.baseUrl}/file/upload`, method: 'POST', body: form, headers, source }
          },
          // S.EE's current and SM.MS-compatible APIs use different success codes.
          validateResponse: (body, statusCode) =>
            statusCode === 200 &&
            isUploadResponseObject(body) &&
            (body.code === 0 || body.code === 200 || (body.code === 'success' && body.success === true)) &&
            (body.success === undefined || body.success === true) &&
            isUploadResponseObject(body.data) &&
            isUploadResponseString(body.data.url) &&
            isUploadResponseString(body.data.hash),
          signal,
          logger: this.logger,
          managed: true,
        })
        if (!result.success) throw new TransferError('provider')
      },
    )
  }

  /**
   * 下载文件
   * @param configMap
   */
  async downloadBucketFile(configMap: ManagedDownloadBatch<DownloadFile & { downloadUrl: string }>): Promise<boolean> {
    return scheduleHttpDownloads(configMap, this.logger, item => ({ url: item.downloadUrl }))
  }
}

export default SmmsApi
