import { StreamLanguage } from '@codemirror/language'

const js = async (typescript = false, jsx = false) =>
  (await import('@codemirror/lang-javascript')).javascript({ typescript, jsx })
export const editorLanguages = {
  css: async () => (await import('@codemirror/lang-css')).css(),
  javascript: () => js(),
  jsx: () => js(false, true),
  typescript: () => js(true),
  tsx: () => js(true, true),
  json: async () => (await import('@codemirror/lang-json')).json(),
  html: async () => (await import('@codemirror/lang-html')).html(),
  php: async () => (await import('@codemirror/lang-php')).php(),
  markdown: async () => (await import('@codemirror/lang-markdown')).markdown(),
  xml: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/xml')).xml),
  python: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/python')).python),
  shell: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/shell')).shell),
  powershell: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/powershell')).powerShell),
  yaml: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/yaml')).yaml),
  properties: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/properties')).properties),
  c: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).c),
  cpp: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).cpp),
  java: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).java),
  dart: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).dart),
  go: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/go')).go),
}
export type EditorLanguage = keyof typeof editorLanguages | 'plaintext'
const extensions: Record<string, EditorLanguage> = {
  css: 'css',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
  json: 'json',
  markdown: 'markdown',
  md: 'markdown',
  xml: 'xml',
  html: 'html',
  htm: 'html',
  vue: 'html',
  php: 'php',
  py: 'python',
  sh: 'shell',
  ps1: 'powershell',
  yaml: 'yaml',
  yml: 'yaml',
  properties: 'properties',
  ini: 'properties',
  conf: 'properties',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  hpp: 'cpp',
  java: 'java',
  dart: 'dart',
  go: 'go',
}
export function detectEditorLanguage(name: string): EditorLanguage {
  const extension = name.toLowerCase().split('.').pop() || ''
  return Object.hasOwn(extensions, extension) ? extensions[extension] : 'plaintext'
}
