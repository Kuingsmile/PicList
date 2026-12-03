import type { ManageApi } from './manageApi'
import type { ManageConfig } from './manageConfig'

let config: ManageConfig | undefined

export default function getManageApi(accountId?: undefined): Promise<ManageConfig>
export default function getManageApi(accountId: string): Promise<ManageApi>
export default async function getManageApi(accountId?: string): Promise<ManageConfig | ManageApi> {
  const { ManageConfig } = await import('./manageConfig')
  const owner = (config ??= new ManageConfig())
  await owner.refreshIfChanged()
  return accountId === undefined ? owner : owner.forAccount(accountId)
}

export function destroyManageClients() {
  return config?.destroy()
}
