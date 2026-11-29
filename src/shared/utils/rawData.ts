import { isProxy, isRef, toRaw, unref } from 'vue'

/** Unwrap Vue state while preserving the object graph and structured-clone types used by IPC. */
export function getRawData(value: any, seen = new WeakMap<object, any>()): any {
  let unwrapped = value
  if (isRef(unwrapped)) {
    const refs = new Set<object>()
    do {
      if (refs.has(unwrapped)) throw new TypeError('A circular chain of Vue refs has no IPC value')
      refs.add(unwrapped)
      unwrapped = unref(unwrapped)
    } while (isRef(unwrapped))
  }
  const raw = isProxy(unwrapped) ? toRaw(unwrapped) : unwrapped
  if (raw === null || typeof raw !== 'object') return raw
  if (seen.has(raw)) return seen.get(raw)
  if (raw instanceof Map) {
    const result = new Map()
    seen.set(raw, result)
    raw.forEach((item, key) => result.set(getRawData(key, seen), getRawData(item, seen)))
    return result
  }
  if (raw instanceof Set) {
    const result = new Set()
    seen.set(raw, result)
    raw.forEach(item => result.add(getRawData(item, seen)))
    return result
  }
  // Let Electron handle native values such as typed arrays, dates and errors.
  const isArray = Array.isArray(raw)
  if (!isArray && Object.prototype.toString.call(raw) !== '[object Object]') return raw
  const result: any = isArray ? new Array(raw.length) : {}
  seen.set(raw, result)
  for (const key of Object.keys(raw)) result[key] = getRawData(raw[key], seen)
  return result
}
