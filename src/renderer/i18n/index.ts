import { createI18n } from 'vue-i18n'

import type { SupportedLocale } from '#/utils/locale'

export const i18n = createI18n({ legacy: false, fallbackLocale: 'zh-CN', messages: {} })

const loaders = {
  en: () => import('./locales/en.json'),
  'zh-CN': () => import('./locales/zh-CN.json'),
  'zh-TW': () => import('./locales/zh-TW.json'),
}
let requestedLocale: SupportedLocale

export async function applyLocale(locale: SupportedLocale) {
  requestedLocale = locale
  if (!i18n.global.availableLocales.includes(locale)) {
    const messages = await loaders[locale]()
    i18n.global.setLocaleMessage(locale, messages.default)
  }
  if (requestedLocale === locale) {
    i18n.global.locale.value = locale
    document.documentElement.lang = locale
  }
}
