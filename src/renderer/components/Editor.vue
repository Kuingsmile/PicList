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

import { type EditorLanguage, editorLanguages } from '@/utils/editorLanguages'

const model = defineModel<string>({ default: '' })
const {
  language = 'javascript',
  readOnly = false,
  wrap = true,
} = defineProps<{
  language?: EditorLanguage
  wrap?: boolean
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
let mixedLineEndings = false
let lineEnding = '\n'
function acceptText(value: string) {
  currentText = value
  lineEnding = value.match(/\r\n|\r|\n/)?.[0] ?? '\n'
  mixedLineEndings = /[\r\n]/.test(value.replaceAll(lineEnding, ''))
}

const wrapping = new Compartment()

function theme(): Extension {
  return document.documentElement.dataset.theme === 'dark' ? oneDark : syntaxHighlighting(defaultHighlightStyle)
}

function access(): Extension {
  return [EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]
}

onMounted(() => {
  acceptText(model.value)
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
      wrapping.of(wrap ? EditorView.lineWrapping : []),
      languageMode.of([]),
      colorTheme.of(theme()),
      accessMode.of(access()),
      EditorView.updateListener.of(update => {
        if (!update.docChanged || update.transactions.some(tr => tr.annotation(Transaction.remote))) return
        if (mixedLineEndings) {
          // CodeMirror offsets count every line break as one character. Keep the original separators in unchanged ranges.
          let raw = 0
          let offset = 0
          const takeUntil = (end: number) => {
            const start = raw
            while (offset < end) {
              if (currentText[raw++] === '\r' && currentText[raw] === '\n') raw++
              offset++
            }
            return currentText.slice(start, raw)
          }
          const parts: string[] = []
          update.changes.iterChanges((from, to, _fromB, _toB, inserted) => {
            parts.push(takeUntil(from), inserted.sliceString(0, undefined, lineEnding))
            takeUntil(to)
          })
          currentText = parts.join('') + currentText.slice(raw)
        } else {
          currentText = update.state.doc.sliceString(0, undefined, lineEnding)
        }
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
    const extension = await editorLanguages[mode]()
    if (active) editor.dispatch({ effects: languageMode.reconfigure(extension) })
  }
})

watch(
  () => readOnly,
  () => view.value?.dispatch({ effects: accessMode.reconfigure(access()) }),
)
watch(
  () => wrap,
  () => view.value?.dispatch({ effects: wrapping.reconfigure(wrap ? EditorView.lineWrapping : []) }),
)
watch(model, value => {
  const editor = view.value
  if (!editor || currentText === value) return
  acceptText(value)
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
