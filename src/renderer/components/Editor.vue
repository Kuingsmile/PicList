<template>
  <div ref="editorRef" class="h-full w-full overflow-hidden rounded-[4px]"></div>
</template>

<script setup lang="ts">
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { defaultHighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { search, searchKeymap } from '@codemirror/search'
import { Compartment, EditorState, type Extension, Transaction } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'

const model = defineModel<string>({ default: '' })
const { language = 'javascript', readOnly = false } = defineProps<{
  language?: 'css' | 'javascript' | 'json' | 'plaintext'
  readOnly?: boolean
}>()
const emit = defineEmits<{ save: [] }>()
const editorRef = useTemplateRef('editorRef')
const view = shallowRef<EditorView>()
const languageMode = new Compartment()
const accessMode = new Compartment()
const colorTheme = new Compartment()
let themeObserver: MutationObserver | undefined
let currentText = ''

const languages = {
  css: async () => (await import('@codemirror/lang-css')).css(),
  javascript: async () => (await import('@codemirror/lang-javascript')).javascript(),
  json: async () => (await import('@codemirror/lang-json')).json(),
}

function theme(): Extension {
  return document.documentElement.dataset.theme === 'dark' ? oneDark : syntaxHighlighting(defaultHighlightStyle)
}

function access(): Extension {
  return [EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]
}

onMounted(() => {
  currentText = model.value
  view.value = new EditorView({
    parent: editorRef.value!,
    doc: currentText,
    extensions: [
      lineNumbers(),
      history(),
      keymap.of([
        {
          key: 'Mod-s',
          run: () => {
            if (!readOnly) emit('save')
            return true
          },
        },
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap,
      ]),
      search({ top: true }),
      EditorView.lineWrapping,
      languageMode.of([]),
      colorTheme.of(theme()),
      accessMode.of(access()),
      EditorView.updateListener.of(update => {
        if (!update.docChanged || update.transactions.some(tr => tr.annotation(Transaction.remote))) return
        currentText = update.state.doc.toString()
        model.value = currentText
      }),
    ],
  })
  themeObserver = new MutationObserver(() => view.value?.dispatch({ effects: colorTheme.reconfigure(theme()) }))
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})

watch([view, () => language], async ([editor, mode], _, onCleanup) => {
  if (!editor) return
  let active = true
  onCleanup(() => {
    active = false
  })
  editor.dispatch({ effects: languageMode.reconfigure([]) })
  if (mode !== 'plaintext') {
    const extension = await languages[mode]()
    if (active) editor.dispatch({ effects: languageMode.reconfigure(extension) })
  }
})

watch(
  () => readOnly,
  () => view.value?.dispatch({ effects: accessMode.reconfigure(access()) }),
)
watch(model, value => {
  const editor = view.value
  if (!editor || currentText === value) return
  currentText = value
  editor.dispatch({
    changes: { from: 0, to: editor.state.doc.length, insert: value },
    annotations: [Transaction.remote.of(true), Transaction.addToHistory.of(false)],
  })
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  view.value?.destroy()
})
</script>

<style scoped>
@import 'tailwindcss' reference;
@import '../assets/css/theme.css' reference;
@import '../assets/css/utilities.css' reference;

:deep(.cm-editor) {
  @apply h-full;
}

:deep(.cm-scroller) {
  @apply font-['Fira_Code','SF_Mono',Monaco,Menlo,'Ubuntu_Mono',monospace];
}

:deep(.cm-search) {
  @apply border-b border-border-secondary bg-bg-secondary p-2! text-main;
}

:deep(.cm-search input) {
  @apply mr-2 rounded-md border border-border bg-bg px-2 py-1 text-main;
}

:deep(.cm-search button) {
  @apply cursor-pointer rounded-md border-none bg-surface-elevated font-medium text-main;
}

:deep(.cm-search button:hover) {
  @apply bg-accent/15;
}
</style>
