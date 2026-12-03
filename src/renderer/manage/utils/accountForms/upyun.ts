import type { FormContext } from './fields'
import type { ProviderForm } from './types'
import { validUrlListEntry } from './urlRules'

export function createUpyunForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: t('pages.manage.constant.upyun.name'),
    configOptions: {
      alias: fields.alias('upyun-A'),
      bucketName: {
        required: true,
        description: t('pages.manage.constant.upyun.bucketDesc'),
        placeholder: t('pages.manage.constant.upyun.bucketPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('bucketName'),
      },
      operator: {
        required: true,
        description: t('pages.manage.constant.upyun.operatorNameDesc'),
        placeholder: t('pages.manage.constant.upyun.operatorNamePlaceholder'),
        type: 'string',
        rule: fields.requiredRule(t('pages.manage.constant.upyun.operatorNameDesc')),
      },
      password: {
        required: true,
        description: t('pages.manage.constant.upyun.operatorPassDesc'),
        placeholder: t('pages.manage.constant.upyun.operatorPassPlaceholder'),
        type: 'string',
        rule: fields.requiredRule(t('pages.manage.constant.upyun.operatorPassDesc')),
      },
      baseDir: {
        required: false,
        description: t('pages.manage.constant.upyun.baseDirDesc'),
        placeholder: t('pages.manage.constant.upyun.baseDirPlaceholder'),
        type: 'string',
        default: '/',
      },
      customUrl: {
        required: true,
        description: t('pages.manage.constant.upyun.accelerationUrlDesc'),
        placeholder: t('pages.manage.constant.upyun.accelerationUrlPlaceholder'),
        type: 'string',
        rule: [
          {
            required: true,
            message: t('pages.manage.constant.upyun.notEmpty'),
            trigger: 'change',
          },
          {
            validator: (_rule, value, callback) => {
              if (value && !value.split(',').every(validUrlListEntry)) {
                callback(new Error(t('pages.manage.constant.upyun.protocolRuleMsg')))
              } else {
                callback()
              }
            },
            trigger: 'change',
          },
        ],
      },
      antiLeechToken: {
        required: false,
        description: t('pages.manage.constant.upyun.antiLeechTokenDesc'),
        placeholder: t('pages.manage.constant.upyun.antiLeechTokenPlaceholder'),
        type: 'string',
        default: '',
        tooltip: t('pages.manage.constant.upyun.antiLeechTokenTooltip'),
      },
      expireTime: {
        required: false,
        description: t('pages.manage.constant.upyun.antiLeechExp'),
        type: 'number',
        default: 0,
      },
      paging: { ...fields.paging },
      itemsPerPage: { ...fields.itemsPerPage },
    },
    explain: t('pages.manage.constant.upyun.explain'),
    options: [
      'alias',
      'bucketName',
      'operator',
      'password',
      'baseDir',
      'customUrl',
      'paging',
      'itemsPerPage',
      'antiLeechToken',
      'expireTime',
    ],
  }
}
