import { II18nLanguage } from '#/constants/app'
import type { ManageProvider } from '#/providerCapabilities'

import { createAliyunForm } from './accountForms/aliyun'
import { createFormContext, type FormContext } from './accountForms/fields'
import { createGitHubForm } from './accountForms/github'
import { createImgurForm } from './accountForms/imgur'
import { createLocalForm } from './accountForms/local'
import { createQiniuForm } from './accountForms/qiniu'
import { createS3Form } from './accountForms/s3plist'
import { createSftpForm } from './accountForms/sftp'
import { createSmmsForm } from './accountForms/smms'
import { createTcyunForm } from './accountForms/tcyun'
import type { AccountForm, ProviderForm, Translate } from './accountForms/types'
import { createUpyunForm } from './accountForms/upyun'
import { createWebDavForm } from './accountForms/webdavplist'

// The provider picker uses this order.
const providers = {
  smms: createSmmsForm,
  qiniu: createQiniuForm,
  github: createGitHubForm,
  aliyun: createAliyunForm,
  tcyun: createTcyunForm,
  upyun: createUpyunForm,
  imgur: createImgurForm,
  s3plist: createS3Form,
  webdavplist: createWebDavForm,
  local: createLocalForm,
  sftp: createSftpForm,
} satisfies Record<ManageProvider, (fields: FormContext) => ProviderForm>

export function getSupportedPicBedList(
  t: Translate,
  language: string = II18nLanguage.ZH_CN,
): Record<string, AccountForm> {
  const fields = createFormContext(t)
  const localePath = language === II18nLanguage.EN ? 'en/' : ''
  const refLink = `https://piclist.cn/${localePath}manage#configuration-page`
  const referenceText = t('pages.manage.constant.referText')
  const forms: Record<string, AccountForm> = {}

  for (const [icon, createForm] of Object.entries(providers)) {
    const form = createForm(fields)
    form.configOptions.customPasteFormat = { ...fields.customPasteFormat }
    form.options.push('customPasteFormat')
    forms[icon] = { ...form, icon, refLink, referenceText }
  }
  return forms
}
