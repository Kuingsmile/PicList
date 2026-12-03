import type { FormContext } from './fields'
import type { ProviderForm } from './types'
import { httpUrlRule } from './urlRules'

export function createLocalForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: t('pages.manage.constant.local.name'),
    configOptions: {
      alias: fields.alias('local-A'),
      baseDir: {
        required: true,
        description: t('pages.manage.constant.local.baseDirDesc'),
        placeholder: t('pages.manage.constant.local.baseDirPlaceholder'),
        type: 'string',
        default: '',
        rule: [
          {
            validator: (_rule, value, callback) => {
              if (!value) {
                callback(new Error(t('pages.manage.constant.local.baseDirRuleMsg')))
              } else {
                callback()
              }
            },
          },
        ],
      },
      customUrl: {
        required: false,
        description: t('pages.manage.constant.local.customUrlDesc'),
        placeholder: t('pages.manage.constant.local.customUrlPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.local.customUrlTooltip'),
        rule: httpUrlRule(t, 'pages.manage.constant.local.customUrlRuleMsg'),
      },
      bucketName: { ...fields.fixedBucket, default: 'local' },
      webPath: {
        required: false,
        description: t('pages.manage.constant.local.webPathDesc'),
        placeholder: t('pages.manage.constant.local.webPathPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.local.webPathTips'),
        default: '',
      },
    },
    explain: t('pages.manage.constant.local.explain'),
    options: ['alias', 'baseDir', 'customUrl', 'bucketName', 'webPath'],
  }
}
