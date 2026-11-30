const REGISTRY_TIMEOUT_MS = 10_000

export async function fetchRegistryJson(url: string, controller: AbortController) {
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(REGISTRY_TIMEOUT_MS)])
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Registry request failed (${res.status})`)
  return res.json()
}
