import type { FormContext } from './fields'
import type { ProviderForm } from './types'
import { validUrlListEntry } from './urlRules'

function hasBalancedBraces(url: string): boolean {
  let depth = 0
  for (const char of url) {
    if (char === '{') depth++
    if (char === '}') {
      if (depth === 0) return false
      depth--
    }
  }
  return depth === 0
}

export function createGitHubForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: 'GitHub',
    configOptions: {
      alias: fields.alias('github-A'),
      token: {
        required: true,
        description: t('pages.manage.constant.github.tokenDesc'),
        placeholder: t('pages.manage.constant.github.tokenPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('token'),
        tooltip: t('pages.manage.constant.github.tokenTips'),
      },
      githubUsername: {
        required: true,
        description: t('pages.manage.constant.userNameDesc'),
        placeholder: t('pages.manage.constant.userNamePlaceholder'),
        type: 'string',
        rule: fields.requiredRule(t('pages.manage.constant.userNameDesc')),
      },
      proxy: { ...fields.proxy },
      paging: { ...fields.paging, default: false },
      customUrl: {
        required: false,
        description: t('pages.manage.constant.github.cdnUrlDesc'),
        placeholder: t('pages.manage.constant.github.cdnUrlPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.github.cdnUrlTips'),
        rule: [
          {
            validator: (_rule, value, callback) => {
              if (!value) return callback()
              const urls: string[] = value.split(',')
              if (!urls.every(validUrlListEntry)) {
                callback(new Error(t('pages.manage.constant.github.protocolRuleMsg')))
              } else if (!urls.every(hasBalancedBraces)) {
                callback(new Error(t('pages.manage.constant.github.bracketRuleMsg')))
              } else {
                callback()
              }
            },
            trigger: 'change',
          },
        ],
      },
    },
    explain: t('pages.manage.constant.github.explain'),
    options: ['alias', 'token', 'githubUsername', 'proxy', 'customUrl'],
  }
}
