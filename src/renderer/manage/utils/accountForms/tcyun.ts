import type { FormContext } from './fields'
import type { ProviderForm } from './types'

export function createTcyunForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: t('pages.manage.constant.tcyun.name'),
    configOptions: {
      alias: fields.alias('tcyun-A'),
      secretId: {
        required: true,
        description: t('pages.manage.constant.secretIdDesc'),
        placeholder: t('pages.manage.constant.secretIdPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('secretId'),
      },
      secretKey: {
        required: true,
        description: t('pages.manage.constant.secretKeyDesc'),
        placeholder: t('pages.manage.constant.secretKeyPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('secretKey'),
      },
      appId: {
        required: true,
        description: t('pages.manage.constant.tcyun.appIdDesc'),
        placeholder: t('pages.manage.constant.tcyun.appIdPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('appId'),
        tooltip: t('pages.manage.constant.tcyun.appIdTips'),
      },
      bucketName: { ...fields.bucketName },
      baseDir: { ...fields.baseDir },
      isAutoCustomUrl: { ...fields.autoCustomUrl },
      paging: { ...fields.paging },
      itemsPerPage: { ...fields.itemsPerPage },
    },
    explain: t('pages.manage.constant.explain'),
    options: [
      'alias',
      'secretId',
      'secretKey',
      'appId',
      'bucketName',
      'baseDir',
      'isAutoCustomUrl',
      'paging',
      'itemsPerPage',
    ],
  }
}
