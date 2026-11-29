import { getRawData } from '#/utils/rawData'

function ipcArgs(args: unknown[]): unknown[] {
  // Plain containers can hold proxies or refs several levels down.
  return args.some(arg => arg !== null && typeof arg === 'object') ? getRawData(args) : args
}

export const rendererIpc = {
  triggerRPC<T>(action: string, ...args: unknown[]) {
    return window.electron.triggerRPC<T>(action, ...ipcArgs(args))
  },
  sendRPC(action: string, ...args: unknown[]) {
    window.electron.sendRPC(action, ...ipcArgs(args))
  },
  sendToMain(channel: string, ...args: unknown[]) {
    window.electron.sendToMain(channel, ...ipcArgs(args))
  },
  get ipcRendererOn() {
    return window.electron.ipcRendererOn
  },
}
