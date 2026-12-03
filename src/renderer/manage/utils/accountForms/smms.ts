import type { FormContext } from './fields'
import type { ProviderForm } from './types'

export function createSmmsForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: 'S.EE',
    configOptions: {
      alias: fields.alias('smms-A'),
      token: {
        required: true,
        description: t('pages.manage.constant.smms.tokenDesc'),
        placeholder: t('pages.manage.constant.smms.tokenPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('token'),
      },
      paging: { ...fields.paging, description: t('pages.manage.constant.pagingDesc') },
    },
    explain: t('pages.manage.constant.smms.explain'),
    options: ['alias', 'token', 'paging'],
  }
}
