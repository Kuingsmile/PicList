import { rendererIpc } from '@/services/rendererIpc'
import { invokeRPC, saveWithFeedback } from '@/services/rpcService'
import { IRPCActionType } from '#/constants/rpcActions'
import { getRawData } from '#/utils/rawData'

export function saveConfig(config: IObj | string, value?: any): Promise<boolean> {
  const configObject = typeof config === 'string' ? { [config]: value } : config
  return saveWithFeedback(() => invokeRPC(IRPCActionType.PICLIST_SAVE_CONFIG, getRawData(configObject)))
}

export async function getConfig<T>(key?: string): Promise<T | undefined> {
  return await rendererIpc.triggerRPC<T>(IRPCActionType.PICLIST_GET_CONFIG, key)
}
