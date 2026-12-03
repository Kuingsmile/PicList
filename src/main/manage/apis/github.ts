import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'
import { setTimeout as delay } from 'node:timers/promises'

import got from 'got'

import type { BucketTextWrite } from '#/bucketText'
import type { ListingData, RepositoryBucket } from '#/listing'
import { ResourceCache } from '#/utils/resourceCache'
import { trimPath } from '#/utils/url'
import UpDownTaskQueue from '~/manage/datastore/upDownTaskQueue'
import type { ListingContext } from '~/manage/listingRequest'
import { TransferError } from '~/manage/transferScheduler'
import {
  encodeObjectPath,
  getOptions,
  getProxyAgents,
  getPublicObjectUrl,
  gotUpload,
  isUploadResponseObject,
  isUploadResponseString,
} from '~/manage/utils/common'
import { type ManagedDownloadBatch, scheduleHttpDownloads } from '~/manage/utils/downloadBatch'
import { ManageLogger } from '~/manage/utils/logger'
import { MIB, scheduleUploadBatch, type UploadBatch } from '~/manage/utils/uploadFile'
import { isImage } from '~/utils/filesystem'

interface TreeEntry {
  path: string
  type: string
  size?: number
  url: string
  mode: string
  sha: string
}

class GithubApi {
  token: string
  username: string
  logger: ManageLogger
  private contentRevision = 0
  private readonly downloadUrls = new ResourceCache<string>(512, () => 1)
  private readonly lifetime = new AbortController()
  private readonly agents: ReturnType<typeof getProxyAgents>
  baseUrl = 'https://api.github.com'
  commonHeaders: IStringKeyMap

  constructor(token: string, username: string, proxy: string | undefined, logger: ManageLogger) {
    this.logger = logger
    this.token = token.startsWith('Bearer ') ? token : `Bearer ${token}`.trim()
    this.username = username
    this.agents = getProxyAgents(proxy)
    this.commonHeaders = {
      Authorization: this.token,
      Accept: 'application/vnd.github+json',
    }
  }

  private repositoryUrl(fullName: string): string {
    if (!/^[\w.-]+\/[\w.-]+$/.test(fullName)) throw new Error('Expected a GitHub repository in owner/repo format')
    return `${this.baseUrl}/repos/${fullName}`
  }

  private contentsUrl(fullName: string, key: string): string {
    return `${this.repositoryUrl(fullName)}/contents/${encodeObjectPath(trimPath(key))}`
  }

  private treeUrl(repoUrl: string, revision: string, prefix: string): string {
    return `${repoUrl}/git/trees/${encodeURIComponent(revision)}:${encodeObjectPath(prefix)}`
  }

  private publicUrl(key: string, branch: string, fullName: string, cdnUrl?: string): string {
    const placeholder = /\{(username|repo|branch|path)\}/g
    const encodedBranch = encodeObjectPath(branch)
    if (cdnUrl && placeholder.test(cdnUrl)) {
      const [owner, repo] = fullName.split('/')
      const values: Record<string, string> = {
        username: owner,
        repo,
        branch: encodedBranch,
        path: encodeObjectPath(key),
      }
      return cdnUrl.replace(placeholder, (_, name: string) => values[name])
    }
    return getPublicObjectUrl(cdnUrl || `https://raw.githubusercontent.com/${fullName}/${encodedBranch}`, key)
  }

  formatFolder(item: TreeEntry, slicedPrefix: string, branch: string, repo: string, cdnUrl: string | undefined) {
    const key = `${slicedPrefix ? `${slicedPrefix}/` : ''}${item.path}/`
    return {
      ...item,
      Key: key,
      url: this.publicUrl(key, branch, repo, cdnUrl),
      key,
      fileSize: 0,
      formatedTime: '',
      fileName: item.path,
      isDir: true,
      checked: false,
      isImage: false,
      match: false,
    }
  }

  destroy() {
    this.lifetime.abort()
    this.downloadUrls.clear()
    this.agents.http?.destroy()
    this.agents.https?.destroy()
  }

  formatFile(item: TreeEntry, slicedPrefix: string, branch: string, repo: string, cdnUrl: string | undefined) {
    const key = slicedPrefix === '' ? item.path : `${slicedPrefix}/${item.path}`
    return {
      ...item,
      Key: key,
      key,
      fileSize: item.size,
      formatedTime: '',
      fileName: item.path,
      isDir: false as const,
      checked: false,
      match: false,
      isImage: isImage(item.path),
      rawUrl: item.url,
      url: this.publicUrl(key, branch, repo, cdnUrl),
    }
  }

  /**
   * get repo list
   */
  async getBucketList(): Promise<RepositoryBucket[]> {
    let initPage = 1
    let res
    const result: RepositoryBucket[] = []
    do {
      res = (await got(
        `${this.baseUrl}/user/repos`,
        getOptions(
          'GET',
          this.commonHeaders,
          { page: initPage, per_page: 100 },
          'json',
          undefined,
          undefined,
          this.agents,
        ),
      )) as any
      if (res.statusCode === 200) {
        res.body.forEach(
          (item: { id: number; name: string; private: boolean; full_name: string; created_at: string }) => {
            result.push({
              ...item,
              Name: item.full_name,
              Location: item.id,
              CreationDate: item.created_at,
            })
          },
        )
      } else {
        return []
      }
      initPage++
    } while (res.body.length > 0)
    return result
  }

  /**
   * 获取branch列表
   */
  async getBucketDomain(param: IStringKeyMap): Promise<any> {
    const repoUrl = this.repositoryUrl(param.bucketName)
    let initPage = 1
    let res
    const result = [] as string[]
    do {
      res = (await got(
        `${repoUrl}/branches`,
        getOptions(
          'GET',
          this.commonHeaders,
          { page: initPage, per_page: 100 },
          'json',
          undefined,
          undefined,
          this.agents,
        ),
      )) as any
      if (res.statusCode === 200) {
        res.body.forEach((item: any) => result.push(item.name))
      } else {
        return []
      }
      initPage++
    } while (res.body.length > 0)
    return result
  }

  async getBucketListRecursively(
    configMap: IStringKeyMap,
    listing: ListingContext<'download'>,
  ): Promise<ListingData<'download'> | void> {
    const { bucketName: repo, customUrl: branch, prefix, cdnUrl } = configMap
    const repoUrl = this.repositoryUrl(repo)
    const slicedPrefix = prefix.replace(/(^\/+|\/+$)/g, '')
    const result: ListingData<'download'> = {
      fullList: [],
      success: false,
      finished: false,
    }
    const treeQueue = [slicedPrefix]
    while (treeQueue.length) {
      if (listing.signal.aborted) {
        result.finished = true
        return result
      }
      const currentPrefix = treeQueue.shift()!
      const res = (await listing.wait(() =>
        got(this.treeUrl(repoUrl, branch, currentPrefix), {
          ...getOptions('GET', this.commonHeaders, {}, 'json', undefined, undefined, this.agents),
          signal: listing.signal,
        }),
      )) as any
      if (res && res.statusCode === 200) {
        const { tree } = res.body
        tree.forEach((item: TreeEntry) => {
          if (item.type === 'tree') {
            treeQueue.push(currentPrefix ? `${currentPrefix}/${item.path}` : item.path)
          } else {
            result.fullList.push(this.formatFile(item, currentPrefix, branch, repo, cdnUrl))
          }
        })
        await listing.publish(result)
        result.fullList = []
      } else {
        result.finished = true
        await listing.publish(result)
        result.fullList = []
        return
      }
    }
    result.success = true
    result.finished = true
    await listing.publish(result)
    result.fullList = []
  }

  async getBucketListBackstage(configMap: IStringKeyMap, listing: ListingContext<'files'>): Promise<void> {
    const { bucketName: repo, customUrl: branch, prefix, cdnUrl } = configMap
    const repoUrl = this.repositoryUrl(repo)
    const slicedPrefix = prefix.replace(/(^\/+|\/+$)/g, '')
    const result: ListingData<'files'> = {
      fullList: [],
      success: false,
      finished: false,
    }
    const res = (await listing.wait(() =>
      got(this.treeUrl(repoUrl, branch, slicedPrefix), {
        ...getOptions('GET', this.commonHeaders, undefined, 'json', undefined, undefined, this.agents),
        signal: listing.signal,
      }),
    )) as any
    if (res && res.statusCode === 200) {
      res.body.tree.forEach((item: TreeEntry) => {
        if (item.type === 'tree') {
          result.fullList.push(this.formatFolder(item, slicedPrefix, branch, repo, cdnUrl))
        } else {
          result.fullList.push(this.formatFile(item, slicedPrefix, branch, repo, cdnUrl))
        }
      })
    } else {
      result.finished = true
      await listing.publish(result)
      result.fullList = []
      return
    }
    result.success = true
    result.finished = true
    await listing.publish(result)
    result.fullList = []
  }

  /**
   * 删除文件
   * @param configMap
   * configMap = {
   * bucketName: string,
   * region: string,
   * key: string
   * }
   */
  async deleteBucketFile(configMap: IStringKeyMap): Promise<boolean> {
    const { bucketName: repo, githubBranch: branch, key, DeleteHash: sha } = configMap
    const body = {
      message: 'deleted by PicList',
      sha,
      branch,
    }
    const res = await got(
      this.contentsUrl(repo, key),
      getOptions('DELETE', this.commonHeaders, undefined, 'json', JSON.stringify(body), undefined, this.agents),
    )
    if (res.statusCode === 200) this.contentRevision++
    return res.statusCode === 200
  }

  /**
   * create a new tree to delete a folder
   * @param configMap
   */
  async deleteBucketFolder(configMap: IStringKeyMap): Promise<boolean> {
    const { githubBranch: branch, key } = configMap
    const repoUrl = this.repositoryUrl(configMap.bucketName)
    const folderPath = trimPath(key)
    if (!folderPath) return false
    // Use the same branch snapshot for the folder contents, base tree, and commit parent.
    const rootRes = (await got(
      `${repoUrl}/branches/${encodeURIComponent(branch)}`,
      getOptions('GET', this.commonHeaders, undefined, 'json', undefined, undefined, this.agents),
    )) as any
    if (rootRes.statusCode !== 200) return false
    const refSha = rootRes.body.commit.sha
    const rootSha = rootRes.body.commit.commit.tree.sha
    const treeRes = (await got(
      this.treeUrl(repoUrl, refSha, folderPath),
      getOptions(
        'GET',
        this.commonHeaders,
        {
          recursive: true,
        },
        'json',
        undefined,
        undefined,
        this.agents,
      ),
    )) as any
    if (treeRes.statusCode !== 200 || treeRes.body.truncated !== false) return false
    const oldTree = treeRes.body.tree
    // create a new tree
    const newTree = oldTree
      .filter((item: any) => item.type === 'blob' || item.type === 'commit')
      .map((item: any) => ({
        path: `${folderPath}/${item.path}`,
        mode: item.mode,
        type: item.type,
        sha: null,
      }))
    if (newTree.length === 0) return false
    const newTreeShaRes = (await got(
      `${repoUrl}/git/trees`,
      getOptions(
        'POST',
        this.commonHeaders,
        undefined,
        'json',
        JSON.stringify({
          base_tree: rootSha,
          tree: newTree,
        }),
        undefined,
        this.agents,
      ),
    )) as any
    if (newTreeShaRes.statusCode !== 201) return false
    const newTreeSha = newTreeShaRes.body.sha
    // create a new commit
    const commitRes = (await got(
      `${repoUrl}/git/commits`,
      getOptions(
        'POST',
        this.commonHeaders,
        undefined,
        'json',
        JSON.stringify({
          message: 'deleted by PicList',
          tree: newTreeSha,
          parents: [refSha],
        }),
        undefined,
        this.agents,
      ),
    )) as any
    if (commitRes.statusCode !== 201) return false
    const commitSha = commitRes.body.sha
    // update the branch
    const updateRefRes = (await got(
      `${repoUrl}/git/refs/heads/${encodeObjectPath(branch)}`,
      getOptions(
        'PATCH',
        this.commonHeaders,
        undefined,
        'json',
        JSON.stringify({
          sha: commitSha,
          force: false,
        }),
        undefined,
        this.agents,
      ),
    )) as any
    if (updateRefRes.statusCode === 200) this.contentRevision++
    return updateRefRes.statusCode === 200
  }

  /**
   * 获取预签名url
   * @param configMap
   * configMap = {
   * bucketName: string,
   * region: string,
   * key: string,
   * expires: number,
   * customUrl: string
   * }
   */
  private downloadKey(item: IStringKeyMap) {
    return JSON.stringify([this.contentRevision, item.bucketName, item.customUrl, item.key])
  }

  async getPreSignedUrl(configMap: IStringKeyMap, signal = this.lifetime.signal): Promise<string> {
    const { bucketName: repo, customUrl: branch, key, rawUrl, githubPrivate: isPrivate } = configMap
    if (!isPrivate) return rawUrl
    return this.downloadUrls.get(this.downloadKey(configMap), signal, 60000, async requestSignal => {
      const res = await got<{ download_url?: string }>(this.contentsUrl(repo, key), {
        headers: this.commonHeaders,
        searchParams: { ref: branch },
        responseType: 'json',
        agent: this.agents,
        signal: requestSignal,
        timeout: { request: 30000 },
        retry: { limit: 0 },
      })
      if (!res.body.download_url) throw new Error('GitHub did not return a download URL')
      return res.body.download_url
    })
  }

  /**
   * 新建文件夹
   * @param configMap
   */
  async createBucketFolder(configMap: IStringKeyMap): Promise<boolean> {
    const { bucketName: repo, githubBranch: branch, key } = configMap
    const base64Content = Buffer.from('created by PicList').toString('base64')
    const body = {
      message: `created a new folder named ${key} by PicList`,
      content: base64Content,
      branch,
    }
    const res = await got(
      this.contentsUrl(repo, `${key}/.gitkeep`),
      getOptions('PUT', this.commonHeaders, undefined, 'json', JSON.stringify(body), undefined, this.agents),
    )
    return res.statusCode === 201
  }

  async saveBucketText({ key, bucketName, githubBranch, sha, content, original }: BucketTextWrite): Promise<boolean> {
    if (!sha || !githubBranch) return false
    const bytes = Buffer.from(original)
    if (
      createHash('sha1')
        .update('blob ' + bytes.length + '\0')
        .update(bytes)
        .digest('hex') !== sha
    )
      return false
    const repo = this.repositoryUrl(bucketName)
    const request = async <T>(method: 'GET' | 'POST' | 'PATCH', route: string, json?: object) =>
      got(repo + route, {
        method,
        headers: this.commonHeaders,
        agent: this.agents,
        json,
        timeout: { request: 30000 },
        retry: { limit: 0 },
      }).json<T>()
    const branch = await request<{ commit: { sha: string; commit: { tree: { sha: string } } } }>(
      'GET',
      '/branches/' + encodeURIComponent(githubBranch),
    )
    const tip = branch.commit.sha
    const root = branch.commit.commit.tree.sha
    interface TreeEntry {
      path: string
      type: string
      mode: string
      sha: string
    }
    let treeSha = root
    let entry: TreeEntry | undefined
    const parts = key.split('/')
    for (const [i, part] of parts.entries()) {
      const tree = await request<{ tree: TreeEntry[] }>('GET', '/git/trees/' + treeSha)
      entry = tree.tree.find(item => item.path === part)
      if (!entry || (i < parts.length - 1 && entry.type !== 'tree')) return false
      treeSha = entry.sha
    }
    if (entry?.sha !== sha || entry.type !== 'blob' || !['100644', '100755'].includes(entry.mode)) return false
    const updated = await request<{ sha: string }>('POST', '/git/trees', {
      base_tree: root,
      tree: [{ path: key, mode: entry.mode, type: 'blob', content }],
    })
    const commit = await request<{ sha: string }>('POST', '/git/commits', {
      message: 'Edited ' + key + ' with PicList',
      tree: updated.sha,
      parents: [tip],
    })
    // A concurrent commit makes this fast-forward fail. No other branch or tree entry is replaced.
    await request('PATCH', '/git/refs/heads/' + encodeObjectPath(githubBranch), { sha: commit.sha, force: false })
    this.contentRevision++
    return true
  }

  /**
   * 上传文件
   * @param configMap
   */
  async uploadBucketFile(configMap: UploadBatch): Promise<boolean> {
    const instance = UpDownTaskQueue.getInstance()
    let shouldDelay = false
    return scheduleUploadBatch(
      configMap,
      {
        provider: 'github',
        account: [this.baseUrl, this.username],
        normalizeKey: true,
        maxFileSize: 100 * MIB - 1,
        accountConcurrency: 1,
      },
      async (file, { id, signal }) => {
        const { bucketName: repo, githubBranch: branch, key, filePath } = file
        if (shouldDelay) await delay(3000, undefined, { signal })
        shouldDelay = true
        const result = await gotUpload(instance, id, {
          prepare: () => {
            const url = this.contentsUrl(repo, key)
            const metadata = JSON.stringify({ message: 'uploaded by PicList', branch })
            const prefix = `${metadata.slice(0, -1)},"content":"`
            const suffix = '"}'
            async function* jsonBody() {
              yield prefix
              // The stream's base64 encoding carries partial triples across file chunks.
              const input = createReadStream(filePath, { encoding: 'base64', signal })
              for await (const chunk of input) {
                if (input.bytesRead > file.fileSize) throw new TransferError('file')
                yield chunk
              }
              if (input.bytesRead !== file.fileSize) throw new TransferError('file')
              yield suffix
            }
            const body = Readable.from(jsonBody(), { objectMode: false })
            const length = Buffer.byteLength(prefix) + 4 * Math.ceil(file.fileSize / 3) + suffix.length
            return {
              url,
              method: 'PUT',
              body,
              source: body,
              headers: { ...this.commonHeaders, 'content-type': 'application/json', 'content-length': String(length) },
              agent: this.agents,
            }
          },
          validateResponse: (body, statusCode) =>
            (statusCode === 200 || statusCode === 201) &&
            isUploadResponseObject(body) &&
            isUploadResponseObject(body.content) &&
            isUploadResponseString(body.content.sha) &&
            isUploadResponseObject(body.commit) &&
            isUploadResponseString(body.commit.sha),
          signal,
          logger: this.logger,
          managed: true,
        })
        if (!result.success) throw new TransferError('provider')
        this.contentRevision++
      },
    )
  }

  /**
   * 下载文件
   * @param configMap
   */
  async downloadBucketFile(configMap: ManagedDownloadBatch): Promise<boolean> {
    return scheduleHttpDownloads(configMap, this.logger, async (item, signal) => ({
      url: await this.getPreSignedUrl({ ...item, rawUrl: item.githubUrl }, signal),
      agent: this.agents,
      onError: () => this.downloadUrls.delete(this.downloadKey(item)),
    }))
  }
}

export default GithubApi
