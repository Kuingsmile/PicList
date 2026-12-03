import type { FormContext } from './fields'
import type { ProviderForm } from './types'

export function createAliyunForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: t('pages.manage.constant.aliyun.name'),
    configOptions: {
      alias: fields.alias('aliyun-A'),
      accessKeyId: {
        required: true,
        description: t('pages.manage.constant.accessKeyIdDesc'),
        placeholder: t('pages.manage.constant.accessKeyIdPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('accessKeyId'),
      },
      accessKeySecret: {
        required: true,
        description: t('pages.manage.constant.accessKeySecretDesc'),
        placeholder: t('pages.manage.constant.accessKeySecretPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('accessKeySecret'),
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
      'accessKeyId',
      'accessKeySecret',
      'bucketName',
      'baseDir',
      'isAutoCustomUrl',
      'paging',
      'itemsPerPage',
    ],
  }
}
