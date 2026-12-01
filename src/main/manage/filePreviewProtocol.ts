import { randomUUID } from 'node:crypto'

import type { WebContents } from 'electron'

export const SFTP_PREVIEW_SCHEME = 'piclist-preview'

interface Preview {
  owner: WebContents
  read: (request: Request) => Promise<Response>
  close: () => void
}

const previews = new Map<string, Preview>()

export function registerFilePreview(
  owner: WebContents,
  lifetime: AbortSignal,
  read: (request: Request, signal: AbortSignal) => Promise<Response>,
) {
  lifetime.throwIfAborted()
  if (owner.isDestroyed()) throw new Error('Preview window closed')
  // Only this unguessable URL crosses IPC. Neither the account credentials nor the remote path is in it.
  const url = `${SFTP_PREVIEW_SCHEME}://file/${randomUUID()}`
  const controller = new AbortController()
  const onNavigation = (event: Electron.WebContentsDidStartNavigationEventParams) => {
    if (event.isMainFrame && !event.isSameDocument) close()
  }
  const close = () => {
    previews.delete(url)
    controller.abort()
    lifetime.removeEventListener('abort', close)
    owner.off('destroyed', close)
    owner.off('render-process-gone', close)
    owner.off('did-start-navigation', onNavigation)
  }
  previews.set(url, { owner, read: request => read(request, controller.signal), close })
  lifetime.addEventListener('abort', close, { once: true })
  owner.once('destroyed', close)
  owner.once('render-process-gone', close)
  owner.on('did-start-navigation', onNavigation)
  return url
}

export function cancelFilePreview(owner: WebContents, url: string) {
  const preview = previews.get(url)
  if (preview?.owner === owner) preview.close()
}

export async function serveFilePreview(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 })
  const preview = previews.get(request.url)
  if (!preview) return new Response(null, { status: 404 })
  try {
    return await preview.read(request)
  } catch {
    // Keep SSH errors, paths and account details out of protocol responses.
    return new Response(null, { status: 404 })
  }
}
