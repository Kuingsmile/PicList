<template>
  <CustomModal
    :visible="true"
    :close-disabled="saving"
    :scrollable="false"
    width="80vw"
    height="80vh"
    :title="fileName"
    @update:visible="requestClose"
  >
    <div class="flex h-full min-h-0 flex-col gap-2 p-4">
      <div class="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <CustomButton
          v-if="markdown && !editing"
          type="secondary"
          :text="t(prefix + (source ? 'renderedMarkdown' : 'viewSource'))"
          @click="source = !source"
        />
        <CustomSwitch
          v-if="showEditor"
          v-model="wrap"
          :title="t(prefix + 'wrapLines')"
          small
          tighter
          no-border
          no-hover
        />
        <CustomButton type="secondary" :icon="Copy" :text="t('common.copy')" @click="emit('copy', draft)" />
        <CustomButton
          v-if="preview.save && !editing"
          type="secondary"
          :icon="Pencil"
          :text="t('common.edit')"
          @click="editing = true"
        />
        <template v-if="editing">
          <CustomButton type="secondary" :disabled="saving" :text="t('common.cancel')" @click="cancelEdit" />
          <CustomButton
            :icon="Save"
            :loading="saving"
            :disabled="saving || !dirty"
            :text="t(prefix + 'saveCloud')"
            @click="save"
          />
        </template>
      </div>
      <div v-if="showEditor" class="min-h-0 flex-1 overflow-hidden rounded-lg border border-border-secondary">
        <Editor
          v-model="draft"
          :language="detectEditorLanguage(fileName)"
          :read-only="!editing || saving"
          :wrap="wrap"
          @save="save"
        />
      </div>
      <MarkdownContent
        v-else
        :html="renderMarkdown(draft)"
        class="min-h-0 flex-1 overflow-auto rounded-lg border border-border-secondary px-6 py-4 select-text"
      />
    </div>
  </CustomModal>
</template>

<script setup lang="ts">
import { Copy, Pencil, Save } from '@lucide/vue'
import { computed, defineAsyncComponent, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import CustomSwitch from '@/components/common/CustomSwitch.vue'
import MarkdownContent from '@/components/common/MarkdownContent.vue'
import useConfirm from '@/composables/useConfirm'
import type { FilePreview } from '@/composables/useFilePreview'
import useMessage from '@/composables/useMessage'
import { detectEditorLanguage } from '@/utils/editorLanguages'
import { renderMarkdown } from '@/utils/markdown'

const Editor = defineAsyncComponent(() => import('@/components/Editor.vue'))
const { fileName, preview } = defineProps<{ fileName: string; preview: FilePreview }>()
const emit = defineEmits<{ copy: [text: string]; close: []; saved: [] }>()
const prefix = 'pages.manage.bucket.'
const { t } = useI18n()
const message = useMessage()
const { confirm } = useConfirm()
const draft = ref(preview.content)
const dirty = computed(() => draft.value !== preview.content)
const markdown = computed(() => preview.kind === 'markdown')
const editing = ref(false)
const source = ref(false)
const wrap = ref(true)
const saving = ref(false)
const showEditor = computed(() => !markdown.value || editing.value || source.value)
async function canDiscard() {
  return !dirty.value || (await confirm({ message: t(prefix + 'discardEdits'), type: 'warning' }))
}
async function cancelEdit() {
  if (saving.value || !(await canDiscard())) return
  draft.value = preview.content
  editing.value = false
}
async function requestClose() {
  if (!saving.value && (await canDiscard())) emit('close')
}
async function save() {
  if (!editing.value || saving.value || !dirty.value || !preview.save) return
  saving.value = true
  try {
    if (!(await preview.save(draft.value))) throw new Error('Write failed')
    message.success(t(prefix + 'savedText'))
    emit('saved')
  } catch {
    message.error(t(prefix + 'saveTextFailed'))
  } finally {
    saving.value = false
  }
}
</script>
