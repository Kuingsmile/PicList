import { rendererIpc } from '@/services/rendererIpc'
import { invokeRPC, saveWithFeedback } from '@/services/rpcService'
import { IRPCActionType } from '#/constants/rpcActions'

export function saveConfig(config: IObj | string, value?: any) {
  const configObj = typeof config === 'string' ? { [config]: value } : config
  return saveWithFeedback(() => invokeRPC(IRPCActionType.MANAGE_SAVE_CONFIG, configObj))
}

export function saveAccountConfig(alias: string, config: IStringKeyMap) {
  // JSONStore accepts string paths. Quote the alias as a single lodash path segment.
  return saveConfig(`picBed["${alias.replace(/["\\]/g, '\\$&')}"]`, config)
}

export async function getConfig<T>(key?: string): Promise<T | undefined> {
  return await rendererIpc.triggerRPC<T>(IRPCActionType.MANAGE_GET_CONFIG, key)
}

export function parseBucketConfigs(value?: string | null): Record<string, IStringKeyMap> | undefined {
  try {
    const parsed = JSON.parse(value ?? '{}')
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
  } catch {
    // An unreadable map can be ignored for display, but must not be overwritten on save.
  }
}

export function removeConfig(key: string, propName: string) {
  return saveWithFeedback(() => invokeRPC(IRPCActionType.MANAGE_REMOVE_CONFIG, key, propName))
}
