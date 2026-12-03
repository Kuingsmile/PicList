import type { FormField, FormRule, Translate } from './types'

export function createFormContext(t: Translate) {
  // The form historically accepts this CJK range. Imported aliases use accountAliasPattern.
  const aliasRule: FormRule[] = [
    { required: true, message: t('pages.manage.constant.inputAlias'), trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (/^[\u4e00-\u9fff_a-zA-Z0-9-]+$/.test(value)) callback()
        else callback(new Error(t('pages.manage.constant.aliasRuleMsg')))
      },
      trigger: 'change',
    },
  ]

  const itemsPerPageRule: FormRule[] = [
    { required: true, message: t('pages.manage.constant.inputItemsPerPage'), trigger: 'blur' },
    { type: 'number', message: t('pages.manage.constant.itemsPPBeNumber'), trigger: 'change' },
    {
      validator: (_rule, value, callback) => {
        if (value < 20 || value > 1000) callback(new Error(t('pages.manage.constant.itemsPPBeNumberLimit')))
        else callback()
      },
      trigger: 'change',
    },
  ]

  const alias = {
    required: true,
    description: t('pages.manage.constant.aliasDesc'),
    placeholder: t('pages.manage.constant.aliasPlaceholder'),
    type: 'string',
    rule: aliasRule,
  } satisfies FormField
  const aliasTooltip = t('pages.manage.constant.aliasTip')

  return {
    t,
    requiredRule(name: string): FormRule[] {
      return [{ required: true, message: t('pages.manage.constant.pleaseInput', { name }), trigger: 'blur' }]
    },
    alias(defaultValue: string, showTooltip = true) {
      return { ...alias, default: defaultValue, ...(showTooltip && { tooltip: aliasTooltip }) }
    },
    paging: {
      required: true,
      description: t('pages.manage.constant.isEnablePaging'),
      default: true,
      type: 'boolean',
      tooltip: t('pages.manage.constant.pagingTip'),
    },
    itemsPerPage: {
      required: true,
      description: t('pages.manage.constant.itemsPerPage'),
      default: 50,
      type: 'number',
      rule: itemsPerPageRule,
      tooltip: t('pages.manage.constant.itemsPPTip'),
    },
    bucketName: {
      required: false,
      description: t('pages.manage.constant.bucketDesc'),
      placeholder: t('pages.manage.constant.bucketPlaceholder'),
      type: 'string',
      tooltip: t('pages.manage.constant.bucketNameTip'),
    },
    fixedBucket: {
      required: true,
      description: t('pages.manage.constant.specialDesc'),
      placeholder: t('pages.manage.constant.specialPlaceholder'),
      type: 'string',
      disabled: true,
      tooltip: t('pages.manage.constant.specialTips'),
    },
    baseDir: {
      required: false,
      description: t('pages.manage.constant.baseDirDesc'),
      placeholder: t('pages.manage.constant.baseDirPlaceholder'),
      type: 'string',
      default: '/',
      tooltip: t('pages.manage.constant.baseDirTip'),
    },
    autoCustomUrl: {
      required: true,
      description: t('pages.manage.constant.isAutoGetCustomUrl'),
      default: true,
      type: 'boolean',
      tooltip: t('pages.manage.constant.isAutoCustomUrlTip'),
    },
    proxy: {
      required: false,
      description: t('pages.manage.constant.proxyDesc'),
      placeholder: t('pages.manage.constant.proxyPlaceholder'),
      type: 'string',
      tooltip: t('pages.manage.constant.proxyTips'),
    },
    customPasteFormat: {
      required: false,
      description: t('pages.manage.setting.copyFormat.storageCustomTitle'),
      placeholder: t('pages.manage.setting.copyFormat.customTips'),
      tooltip: t('pages.manage.setting.copyFormat.storageCustomTips'),
      type: 'string',
      default: '',
    },
  } as const
}

export type FormContext = ReturnType<typeof createFormContext>
