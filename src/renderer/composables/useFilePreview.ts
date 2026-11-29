import { computed, onScopeDispose, shallowRef } from 'vue'

import { loadFilePreview, type PreviewKind, type PreviewSource } from '@/manage/utils/filePreview'

export function useFilePreview() {
  const preview = shallowRef<{ kind: PreviewKind; content: string }>()
  let controller: AbortController | undefined
  let objectUrl = ''

  function close() {
    controller?.abort()
    controller = undefined
    preview.value = undefined
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = ''
  }

  async function open(kind: PreviewKind, source: PreviewSource) {
    close()
    const request = new AbortController()
    controller = request
    try {
      const content = await loadFilePreview(kind, source, request.signal)
      // RPCs cannot be cancelled; an older request must never reopen a preview.
      if (request.signal.aborted) return
      if (typeof content === 'string') {
        preview.value = { kind, content }
      } else {
        // Servers may return application/octet-stream, and blob URLs have no file extension.
        const needsMediaType = (kind === 'audio' || kind === 'video') && !/^(video|audio)\//.test(content.type)
        const blob = needsMediaType && source.mimeType ? content.slice(0, content.size, source.mimeType) : content
        objectUrl = URL.createObjectURL(blob)
        preview.value = { kind, content: objectUrl }
      }
    } catch (error) {
      if (!request.signal.aborted) throw error
    }
  }

  function visible(kind: PreviewKind) {
    return computed({
      get: () => preview.value?.kind === kind,
      set: (value: boolean) => {
        if (!value) close()
      },
    })
  }

  onScopeDispose(close)
  return { preview, open, close, visible }
}
