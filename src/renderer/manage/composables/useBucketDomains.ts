import { computed, ref } from 'vue'

import { getConfig, parseBucketConfigs, saveAccountConfig } from '@/manage/services/configService'
import { useManageStore } from '@/manage/stores/manageStore'
import type { BucketLocation, BucketViewLifecycle } from '@/manage/types/bucket'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import { getProviderCapabilities } from '#/providerCapabilities'

interface BucketDomainOptions extends Pick<BucketLocation, 'configMap' | 'currentPicBedName'>, BucketViewLifecycle {}

function s3BucketDomain(bucket: string, config: IStringKeyMap) {
  const { endpoint, sslEnabled, s3ForcePathStyle } = config
  if (!endpoint) return `https://${bucket}.s3.amazonaws.com`
  const url = URL.parse(/^https?:\/\//i.test(endpoint) ? endpoint : `${sslEnabled ? 'https' : 'http'}://${endpoint}`)
  if (!url) return ''
  return s3ForcePathStyle ? `${url.origin}/${bucket}` : `${url.protocol}//${bucket}.${url.host}`
}

export function useBucketDomains({ configMap, currentPicBedName, getGeneration, isDisposed }: BucketDomainOptions) {
  const manageStore = useManageStore()
  const customDomainList = ref<{ label: string; value: string }[]>([])

  const currentCustomDomain = ref('')

  const domainMode = computed(() => getProviderCapabilities(currentPicBedName.value).domainMode)
  const editable = computed(() => domainMode.value === 'automatic' || domainMode.value === 'manual')
  const autoDomain = computed(() => manageStore.config.picBed[configMap.value.alias].isAutoCustomUrl ?? true)
  const domainControl = computed(() => {
    if (
      (domainMode.value === 'automatic' || domainMode.value === 'branch') &&
      customDomainList.value.length > 1 &&
      autoDomain.value
    )
      return 'select'
    if (editable.value) return 'input'
    return currentCustomDomain.value ? 'text' : 'none'
  })

  async function saveCustomDomain(config: IStringKeyMap, buckets: Record<string, IStringKeyMap>) {
    const { alias, bucketName } = configMap.value
    if (buckets[bucketName]?.customUrl === currentCustomDomain.value) return
    const updated = { ...buckets, [bucketName]: { ...buckets[bucketName], customUrl: currentCustomDomain.value } }
    if (await saveAccountConfig(alias, { ...config, transformedConfig: JSON.stringify(updated) })) {
      await manageStore.refreshConfig()
    }
  }

  async function handleChangeCustomUrl(generation = getGeneration()) {
    if (!editable.value) return
    const configs = await getConfig<IStringKeyMap>('picBed')
    if (isDisposed() || generation !== getGeneration()) return
    const config = configs?.[configMap.value.alias]
    const buckets = parseBucketConfigs(config?.transformedConfig)
    if (!config || !buckets) throw new Error('Cannot read bucket settings')
    await saveCustomDomain(config, buckets)
  }

  async function initCustomDomainList(generation = getGeneration()) {
    customDomainList.value = []
    currentCustomDomain.value = ''
    if (
      (domainMode.value === 'automatic' && autoDomain.value) ||
      domainMode.value === 'branch' ||
      domainMode.value === 'fixed'
    ) {
      const param = {
        bucketName: configMap.value.bucketName,
        region: configMap.value.bucketConfig.Location,
      }
      let defaultUrl = ''
      if (currentPicBedName.value === 'tcyun') {
        defaultUrl = `https://${configMap.value.bucketName}.cos.${configMap.value.bucketConfig.Location}.myqcloud.com`
      } else if (currentPicBedName.value === 'aliyun') {
        defaultUrl = `https://${configMap.value.bucketName}.${configMap.value.bucketConfig.Location}.aliyuncs.com`
      } else if (currentPicBedName.value === 'github') {
        defaultUrl = 'main'
      }
      let res: unknown
      try {
        res = await rendererIpc.triggerRPC(IRPCActionType.MANAGE_GET_BUCKET_DOMAIN, configMap.value.alias, param)
      } catch {
        // Domain discovery is optional. Listing can use the provider default.
      }
      if (isDisposed() || generation !== getGeneration()) return
      const domains: string[] = Array.isArray(res)
        ? res.filter((item): item is string => typeof item === 'string' && !!item.trim())
        : []
      const urls = domains.map(domain =>
        currentPicBedName.value === 'github' || /^https?:\/\//i.test(domain)
          ? domain
          : `${manageStore.config.settings.isForceCustomUrlHttps ? 'https' : 'http'}://${domain}`,
      )
      if (!urls.length || (defaultUrl && currentPicBedName.value !== 'github')) urls.push(defaultUrl)
      customDomainList.value = urls.map(value => ({ label: value, value }))
      currentCustomDomain.value = urls[0]
      return
    }

    if (!editable.value) return
    const configs = await getConfig<IStringKeyMap>('picBed')
    if (isDisposed() || generation !== getGeneration()) return
    const { alias, bucketName } = configMap.value
    const config = configs?.[alias]
    if (!config) throw new Error('Cannot read bucket settings')
    const buckets = parseBucketConfigs(config.transformedConfig)
    const customUrl = buckets?.[bucketName]?.customUrl
    currentCustomDomain.value = typeof customUrl === 'string' ? customUrl : ''
    if (domainMode.value === 'automatic') return

    if (currentPicBedName.value === 's3plist') {
      currentCustomDomain.value ||= config.customUrl || s3BucketDomain(bucketName, config)
      if (!currentCustomDomain.value) return
    } else if (currentPicBedName.value === 'webdavplist') {
      if (!currentCustomDomain.value && config.endpoint) {
        currentCustomDomain.value = /^https?:\/\//i.test(config.endpoint)
          ? config.endpoint
          : `http://${config.endpoint}`
      }
    } else if (manageStore.config.settings.isForceCustomUrlHttps) {
      currentCustomDomain.value = currentCustomDomain.value.replace(/^http:\/\//, 'https://')
    }
    if (buckets) await saveCustomDomain(config, buckets)
  }
  return { domainControl, customDomainList, currentCustomDomain, handleChangeCustomUrl, initCustomDomainList }
}
