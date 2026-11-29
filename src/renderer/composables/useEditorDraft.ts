import { useEventListener } from '@vueuse/core'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

import useConfirm from '@/composables/useConfirm'

export function useEditorDraft() {
  const editorVisible = ref(false)
  const editorContent = ref('')
  const savingEditor = ref(false)
  const { confirm } = useConfirm()
  const { t } = useI18n()
  let savedContent = ''
  let pendingConfirmation: Promise<boolean> | undefined

  function openDraft(content: string) {
    savedContent = content
    editorContent.value = content
    editorVisible.value = true
  }

  function finishSave(content: string) {
    savedContent = content
    if (editorContent.value !== content) return false
    editorVisible.value = false
    return true
  }

  async function canClose() {
    if (!editorVisible.value) return true
    if (savingEditor.value) return false
    if (editorContent.value === savedContent) return true
    pendingConfirmation ??= confirm({
      title: t('common.discardEditorTitle'),
      message: t('common.discardEditorMessage'),
      confirmButtonText: t('common.discardEdits'),
      cancelButtonText: t('common.keepEditing'),
      type: 'warning',
    }).finally(() => {
      pendingConfirmation = undefined
    })
    return pendingConfirmation
  }

  async function closeEditor() {
    if (await canClose()) editorVisible.value = false
  }

  useEventListener(window, 'beforeunload', event => {
    if (editorVisible.value && editorContent.value !== savedContent) event.preventDefault()
  })
  onBeforeRouteLeave(canClose)
  onBeforeRouteUpdate((to, from) => to.path === from.path || canClose())
  return { editorVisible, editorContent, savingEditor, openDraft, finishSave, closeEditor }
}
