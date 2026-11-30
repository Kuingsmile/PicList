import path from 'node:path'

import axios from 'axios'

import { deleteFailedLog, deleteLog } from '~/utils/deleteLog'

interface IConfigMap {
  fileName: string
  config: {
    url: string
    username?: string
    password?: string
    uploadPath?: string
    token?: string
  }
}

const getAListToken = async (
  normalizedUrl: string,
  username: string,
  password: string,
): Promise<string | undefined> => {
  const res = await axios.post(`${normalizedUrl}/api/auth/login`, {
    username,
    password,
  })
  if (res.data.code === 200 && res.data.message === 'success') {
    return res.data.data.token
  }
}

export default class AListplistApi {
  static async delete(configMap: IConfigMap): Promise<boolean> {
    const { fileName, config } = configMap
    try {
      const { url, username, password, uploadPath } = config
      const normalizedUrl = (url ?? '').trim().replace(/\/+$/, '')
      if (!normalizedUrl) {
        deleteFailedLog(fileName, 'Alist', 'No server URL provided')
        return false
      }
      const remoteFileName = fileName.replace(/\\/g, '/')
      if (remoteFileName.split('/').includes('..')) {
        deleteFailedLog(fileName, 'Alist', 'Parent directory segments are not allowed in the file name')
        return false
      }
      let token = config.token
      if (!token && username && password) {
        token = await getAListToken(normalizedUrl, username, password)
      }
      if (!token) {
        deleteFailedLog(fileName, 'Alist', 'No valid token or username/password provided')
        return false
      }
      const result = await axios.request({
        method: 'post',
        url: `${normalizedUrl}/api/fs/remove`,
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        data: {
          dir: path.posix.join('/', (uploadPath ?? '').replace(/\\/g, '/'), path.posix.dirname(remoteFileName)),
          names: [path.posix.basename(remoteFileName)],
        },
      })
      const ok = result.data.code === 200
      deleteLog(fileName, 'Alist', ok)
      return ok
    } catch (error: any) {
      deleteFailedLog(fileName, 'Alist', error)
      return false
    }
  }
}
