import type { FormContext } from './fields'
import type { ProviderForm } from './types'

export function createQiniuForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: t('pages.manage.constant.qiniu.name'),
    configOptions: {
      alias: fields.alias('qiniu-A'),
      accessKey: {
        required: true,
        description: t('pages.manage.constant.accessKeyDesc'),
        placeholder: t('pages.manage.constant.accessKeyPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('accessKey'),
      },
      secretKey: {
        required: true,
        description: t('pages.manage.constant.secretKeyDesc'),
        placeholder: t('pages.manage.constant.secretKeyPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('secretKey'),
      },
      bucketName: { ...fields.bucketName },
      baseDir: { ...fields.baseDir },
      isAutoCustomUrl: { ...fields.autoCustomUrl },
      paging: { ...fields.paging },
      itemsPerPage: { ...fields.itemsPerPage },
    },
    explain: t('pages.manage.constant.explain'),
    options: ['alias', 'accessKey', 'secretKey', 'bucketName', 'baseDir', 'isAutoCustomUrl', 'paging', 'itemsPerPage'],
  }
}
