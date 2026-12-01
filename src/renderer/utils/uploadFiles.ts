import { isUrl } from '#/utils/url'

export function getUploadFiles(files: FileList): IFileWithPath[] {
  return Array.from(files, file => ({
    name: file.name,
    path: window.electron.showFilePath(file),
  }))
}

function extractDraggedUrl(dataTransfer: DataTransfer): string | undefined {
  const html = dataTransfer.getData('text/html')
  if (html) {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const src = doc.querySelector('img')?.getAttribute('src')?.trim()
    if (src && isUrl(src)) return src
  }

  const uri = dataTransfer
    .getData('text/uri-list')
    .split(/\r?\n/)
    .map(line => line.trim())
    .find(isUrl)
  if (uri) return uri

  const text = dataTransfer.getData('text/plain').trim()
  return isUrl(text) ? text : undefined
}

export function getDroppedUploadFiles(dataTransfer: DataTransfer): IFileWithPath[] {
  // Browser images can include a File with no local path alongside their URL.
  const files = getUploadFiles(dataTransfer.files).filter(file => file.path)
  if (files.length) return files

  const url = extractDraggedUrl(dataTransfer)
  return url ? [{ path: url }] : []
}
