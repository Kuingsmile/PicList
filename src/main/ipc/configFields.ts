import type { IPluginConfig } from 'piclist'

export function serializeConfigFields(fields: IPluginConfig[]): IPicGoPluginConfig[] {
  return fields.map(field => {
    const data = { ...field }
    if (typeof data.default === 'function') data.default = data.default()
    if (typeof data.choices === 'function') data.choices = data.choices()

    // Core prompt hooks such as normalizeDefault cannot cross Electron IPC.
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'function') delete data[key]
    }
    return data
  })
}
