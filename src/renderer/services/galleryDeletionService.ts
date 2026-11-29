import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'

export default class ALLApi {
  static async delete(configMap: IStringKeyMap): Promise<boolean> {
    return (await rendererIpc.triggerRPC(IRPCActionType.DELETE_ALL_API, configMap)) || false
  }
}
