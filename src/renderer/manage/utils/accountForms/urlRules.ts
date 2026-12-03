import type { FormRule, Translate } from './types'

// GitHub and Upyun allow empty comma-separated entries and an omitted scheme name before "://".
export function validUrlListEntry(url: string): boolean {
  return url === '' || /^(?:https?)?:\/\//.test(url)
}

export function httpUrlRule(t: Translate, messageKey: string): FormRule[] {
  return [
    {
      validator: (_rule, value, callback) => {
        if (value && !/^https?:\/\/.+/.test(value)) callback(new Error(t(messageKey)))
        else callback()
      },
      trigger: 'change',
    },
  ]
}
