import type { FormContext } from './fields'
import type { ProviderForm } from './types'
import { httpUrlRule } from './urlRules'

export function createWebDavForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: 'WebDAV',
    configOptions: {
      alias: fields.alias('webdavplist-A'),
      endpoint: {
        required: true,
        description: t('pages.manage.constant.webdav.hostDesc'),
        placeholder: t('pages.manage.constant.webdav.hostPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('rootDomain'),
        tooltip: t('pages.manage.constant.webdav.hostTips'),
      },
      username: {
        required: true,
        description: t('pages.manage.constant.userNameDesc'),
        placeholder: t('pages.manage.constant.userNamePlaceholder'),
        type: 'string',
        rule: fields.requiredRule('username'),
      },
      bucketName: { ...fields.fixedBucket, default: 'webdav' },
      password: {
        required: true,
        description: t('pages.manage.constant.passwordDesc'),
        placeholder: t('pages.manage.constant.passwordPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('password'),
      },
      baseDir: {
        required: false,
        description: t('pages.manage.constant.webdav.baseDirDesc'),
        placeholder: t('pages.manage.constant.webdav.baseDirPlaceholder'),
        type: 'string',
        default: '/',
      },
      customUrl: {
        required: false,
        description: t('pages.manage.constant.webdav.customUrlDesc'),
        placeholder: t('pages.manage.constant.webdav.customUrlPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.webdav.customUrlTips'),
        rule: httpUrlRule(t, 'pages.manage.constant.webdav.protocolRuleMsg'),
      },
      webPath: {
        required: false,
        description: t('pages.manage.constant.webdav.webPathDesc'),
        placeholder: t('pages.manage.constant.webdav.webPathPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.webdav.webPathTips'),
        default: '',
      },
      proxy: { ...fields.proxy },
      sslEnabled: {
        required: true,
        description: t('pages.manage.constant.webdav.enableHttpsDesc'),
        default: true,
        type: 'boolean',
        tooltip: t('pages.manage.constant.webdav.enableHttpsTips'),
      },
      authType: {
        required: true,
        description: t('pages.manage.constant.webdav.authTypeDesc'),
        default: 'basic',
        type: 'select',
        selectOptions: {
          basic: 'Basic',
          digest: 'Digest',
        },
      },
    },
    explain: t('pages.manage.constant.webdav.explain'),
    options: [
      'alias',
      'endpoint',
      'username',
      'password',
      'bucketName',
      'baseDir',
      'customUrl',
      'webPath',
      'proxy',
      'sslEnabled',
      'authType',
    ],
  }
}
