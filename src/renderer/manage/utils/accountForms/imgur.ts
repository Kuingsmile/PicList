import type { FormContext } from './fields'
import type { ProviderForm } from './types'

export function createImgurForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: 'Imgur',
    configOptions: {
      alias: fields.alias('imgur-A', false),
      imgurUserName: {
        required: true,
        description: t('pages.manage.constant.userNameDesc'),
        placeholder: t('pages.manage.constant.userNamePlaceholder'),
        type: 'string',
        rule: fields.requiredRule('imgurUserName'),
      },
      accessToken: {
        required: true,
        description: t('pages.manage.constant.imgur.accessTokenDesc'),
        placeholder: t('pages.manage.constant.imgur.accessTokenPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('accessToken'),
        tooltip: t('pages.manage.constant.imgur.accessTokenTips'),
      },
      proxy: { ...fields.proxy },
    },
    explain: t('pages.manage.constant.imgur.explain'),
    options: ['alias', 'imgurUserName', 'accessToken', 'proxy'],
  }
}
