import { appConfigPath } from '@core/datastore/dirs'
import axios from 'axios'
import fs from 'fs-extra'
import { HttpsProxyAgent } from 'hpagent'
import { IConfig } from 'piclist'

import { IToolboxItemCheckStatus, IToolboxItemType } from '#/constants/app'
import { t } from '~/i18n'
import { sendToolboxResWithType } from '~/ipc/routes/toolbox/utils'

const sendToolboxRes = sendToolboxResWithType(IToolboxItemType.HAS_PROBLEM_WITH_PROXY)

export const checkProxyMap: IToolboxCheckerMap<string> = {
  [IToolboxItemType.HAS_PROBLEM_WITH_PROXY]: async event => {
    sendToolboxRes(event, {
      status: IToolboxItemCheckStatus.LOADING,
    })
    let config: IConfig | undefined
    try {
      config = (await fs.readJSON(appConfigPath())) as IConfig
    } catch {}
    const proxy = config?.picBed?.proxy
    if (!proxy) {
      return sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.SUCCESS,
        msg: t('main.toolbox.noProxy'),
      })
    }

    const proxyUrl = typeof proxy === 'string' ? URL.parse(proxy) : null
    if (!proxyUrl || !['http:', 'https:'].includes(proxyUrl.protocol)) {
      return sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.ERROR,
        msg: t('main.toolbox.incorrectProxyTips'),
      })
    }

    const httpsAgent = new HttpsProxyAgent({ proxy: proxyUrl })
    try {
      await axios.get('https://www.google.com', { httpsAgent, proxy: false, timeout: 10_000 })
      return sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.SUCCESS,
        msg: t('main.toolbox.checkProxySuccessTips'),
      })
    } catch {
      return sendToolboxRes(event, {
        status: IToolboxItemCheckStatus.ERROR,
        msg: t('main.toolbox.checkProxyFailedTips'),
      })
    } finally {
      httpsAgent.destroy()
    }
  },
}
