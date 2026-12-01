import picgo from '@core/picgo'
import { get } from 'lodash-es'
import type { IPicGo } from 'piclist'

import { RpcError } from '#/rpc'
import { IRPCActionType, IRPCType } from '~/constants'
import { defineRpcHandler, RPCRouter } from '~/ipc/router'
import deleteRoutes from '~/ipc/routes/picbed/delete'
import getPicBeds from '~/utils/getPicBeds'
import {
  changeCurrentUploader,
  deleteUploaderConfig,
  duplicateUploaderConfig,
  getUploaderConfigList,
  selectUploaderConfig,
  updateUploaderConfig,
} from '~/utils/handleUploaderConfig'

const picbedRouter = new RPCRouter()

function emptyProfileContext(type: string): IPicGo {
  // Uploaders such as Aliyun use the active profile's saved values as schema defaults.
  const saved = picgo.getConfig<IStringKeyMap>()
  const config = { ...saved, picBed: { ...saved.picBed, [type]: {} } }
  const ctx: IPicGo = Object.create(picgo)
  ctx.getConfig = (key?: string) => (key ? get(config, key) : config)
  return ctx
}

const handleConfigWithFunction = (config: any[]) => {
  for (const i in config) {
    if (typeof config[i].default === 'function') {
      config[i].default = config[i].default()
    }
    if (typeof config[i].choices === 'function') {
      config[i].choices = config[i].choices()
    }
  }
  return config
}

const picbedRoutes = [
  {
    action: IRPCActionType.PICBED_GET_UPLOAD_TARGETS,
    handler: async (): Promise<IUploadTarget[]> => {
      const uploaders = picgo.getConfig<IUploaderConfig>('uploader') || {}
      return getPicBeds()
        .picBeds.filter(item => item.visible)
        .flatMap(item => {
          const configs = uploaders[item.type]?.configList
          const currentConfig = picgo.getConfig<IStringKeyMap>(`picBed.${item.type}`)
          return configs?.length
            ? configs.map(config => ({
                type: item.type,
                name: item.name,
                configId: config._id,
                configName: config._configName || 'Default',
              }))
            : [{ type: item.type, name: item.name, configId: '', configName: currentConfig?._configName || 'Default' }]
        })
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.PICBED_SELECT_UPLOAD_TARGET,
    handler: defineRpcHandler(IRPCActionType.PICBED_SELECT_UPLOAD_TARGET, async (_, [type, id]) => {
      if (!getPicBeds().picBeds.some(item => item.type === type && item.visible)) throw new RpcError('NOT_FOUND')
      const configs = picgo.getConfig<IUploaderConfigItem>(`uploader.${type}`)?.configList
      const config = id ? configs?.find(item => item._id === id) : picgo.getConfig<IStringKeyMap>(`picBed.${type}`)
      if ((id && !config) || (!id && configs?.length)) throw new RpcError('NOT_FOUND')
      changeCurrentUploader(type, config, id)
      return true
    }),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.PICBED_GET_CONFIG_LIST,
    handler: async (_: IIPCEvent, args: [type: string]) => {
      const config = getUploaderConfigList(args[0])
      return config
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.PICBED_DELETE_CONFIG,
    handler: defineRpcHandler(
      IRPCActionType.PICBED_DELETE_CONFIG,
      async (_: IIPCEvent, args: [type: string, id: string]) => {
        const [type, id] = args
        const config = deleteUploaderConfig(type, id)
        return config
      },
    ),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.PICBED_DUPLICATE_CONFIG,
    handler: defineRpcHandler(
      IRPCActionType.PICBED_DUPLICATE_CONFIG,
      async (_: IIPCEvent, args: [type: string, id: string, newName: string]) => {
        const [type, id, newName] = args
        const config = duplicateUploaderConfig(type, id, newName)
        return config
      },
    ),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.UPLOADER_SELECT,
    handler: defineRpcHandler(
      IRPCActionType.UPLOADER_SELECT,
      async (_: IIPCEvent, args: [type: string, id: string]) => {
        const [type, id] = args
        selectUploaderConfig(type, id)
        return true
      },
    ),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.UPLOADER_UPDATE_CONFIG,
    handler: defineRpcHandler(
      IRPCActionType.UPLOADER_UPDATE_CONFIG,
      async (_: IIPCEvent, args: [type: string, id: string, config: IStringKeyMap]) => {
        const [type, id, config] = args
        updateUploaderConfig(type, id, config)
        return true
      },
    ),
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.PICBED_GET_PICBED_CONFIG,
    handler: async (_: IIPCEvent, [type, mode]: [type: string, mode?: 'defaults']) => {
      const uploader = picgo.helper.uploader.get(type)
      const fields = uploader?.config?.(mode === 'defaults' ? emptyProfileContext(type) : picgo) || []
      return { config: handleConfigWithFunction(fields), name: uploader?.name || type }
    },
    type: IRPCType.INVOKE,
  },
]

const picBedsRoutes = [...picbedRoutes, ...deleteRoutes]

picbedRouter.addBatch(picBedsRoutes)

export { picbedRouter }
