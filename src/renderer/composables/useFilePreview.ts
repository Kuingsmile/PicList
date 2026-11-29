import { computed, onScopeDispose, shallowRef } from 'vue'

import { loadFilePreview, type PreviewKind, type PreviewSource } from '@/manage/utils/filePreview'

export interface FilePreview {
  kind: PreviewKind
  content: string
  loading?: boolean
  save?: (content: string) => Promise<boolean | undefined>
}

export function useFilePreview() {
  const preview = shallowRef<FilePreview>()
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
    if (kind === 'image') preview.value = { kind, content: '', loading: true }
    try {
      const canSave = source.prepareSave ? await source.prepareSave().catch(() => false) : true
      if (request.signal.aborted) return
      const content = await loadFilePreview(kind, source, request.signal)
      // RPCs cannot be cancelled; an older request must never reopen a preview.
      if (request.signal.aborted) return
      if (typeof content === 'string') {
        preview.value = { kind, content }
      } else if ('editable' in content) {
        const save = source.save
        const prefix = content.bom ? '\uFEFF' : ''
        preview.value = {
          kind,
          content: content.text,
          save: canSave && content.editable && save ? text => save(prefix + text, prefix + content.text) : undefined,
        }
      } else {
        objectUrl = URL.createObjectURL(content)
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
        if (!value && preview.value?.kind === kind) close()
      },
    })
  }

  onScopeDispose(close)
  return { preview, open, close, visible }
}
