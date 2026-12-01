import { randomUUID } from 'node:crypto'

import { GalleryDB } from '@core/datastore'

import getManageApi from '~/manage'

import {
  type BulkContext,
  type BulkInput,
  type BulkPolicy,
  type BulkSnapshot,
  isBulkPolicy,
} from '../../shared/bulkChanges'
import { createGalleryAdapter } from './gallery'
import { createRemoteAdapter } from './remote'
import { BulkChangeSession } from './session'

const MAX_SESSIONS_PER_OWNER = 16
const IDLE_TTL_MS = 30 * 60 * 1000

interface SessionEntry {
  scope: string
  session: BulkChangeSession
  run?: Promise<BulkSnapshot>
  idleTimer?: NodeJS.Timeout
  releaseAfterRun?: boolean
}

class PreviewOwner {
  readonly sessions = new Map<string, SessionEntry>()
  generation = 0

  constructor(sender: IIPCEvent['sender']) {
    const release = () => {
      this.generation++
      for (const entry of this.sessions.values()) {
        if (entry.run) entry.releaseAfterRun = true
        else this.remove(entry)
      }
    }
    sender.on('did-start-loading', release)
    sender.on('render-process-gone', release)
    sender.once('destroyed', release)
  }

  remove(entry: SessionEntry) {
    clearTimeout(entry.idleTimer)
    return this.sessions.delete(entry.session.plan.id)
  }

  startIdleTimer(entry: SessionEntry) {
    entry.idleTimer = setTimeout(() => this.remove(entry), IDLE_TTL_MS).unref()
  }

  remember(generation: number, scope: string, session: BulkChangeSession) {
    if (generation !== this.generation) throw new Error('Preview window changed')
    if (this.sessions.size >= MAX_SESSIONS_PER_OWNER) {
      const oldestIdle = [...this.sessions.values()].find(entry => !entry.run)
      if (!oldestIdle) throw new Error('Too many running bulk changes in this window')
      this.remove(oldestIdle)
    }
    const entry = { scope, session }
    this.sessions.set(session.plan.id, entry)
    this.startIdleTimer(entry)
    return session.snapshot()
  }
}

const owners = new WeakMap<IIPCEvent['sender'], PreviewOwner>()
const busyScopes = new Set<string>()

function inputs(value: unknown): asserts value is BulkInput[] {
  if (
    !Array.isArray(value) ||
    !value.length ||
    value.length > 10000 ||
    value.some(item => !item || !['id', 'source', 'target'].every(key => typeof item[key] === 'string')) ||
    value.some(item => !item.id || !item.source) ||
    new Set(value.map(item => item.id)).size !== value.length
  )
    throw new Error('Invalid bulk selection')
}

function previewOwner(sender: IIPCEvent['sender']) {
  if (sender.isDestroyed()) throw new Error('Preview window was closed')
  let owner = owners.get(sender)
  if (!owner) {
    owner = new PreviewOwner(sender)
    owners.set(sender, owner)
  }
  return owner
}

export async function previewRemoteChanges(event: IIPCEvent, context: BulkContext, selection: BulkInput[]) {
  inputs(selection)
  if (
    !context ||
    !['provider', 'accountId', 'bucketName', 'region'].every(
      key => typeof context[key as keyof BulkContext] === 'string',
    )
  ) {
    throw new Error('Invalid provider context')
  }
  const owner = previewOwner(event.sender)
  const { generation } = owner
  const api = await getManageApi(context.accountId)
  if (api.currentPicBedConfig.picBedName !== context.provider) throw new Error('Provider context changed')
  const frozenContext = Object.freeze({
    provider: context.provider,
    accountId: context.accountId,
    bucketName: context.bucketName,
    region: context.region,
  })
  const adapter = await createRemoteAdapter(frozenContext, await api.createClient(), api.signal)
  const session = await BulkChangeSession.preview(
    randomUUID(),
    selection.map(item => ({
      id: JSON.stringify([frozenContext, item.source]),
      source: item.source,
      target: item.target,
      context: frozenContext,
    })),
    adapter,
  )
  return owner.remember(generation, JSON.stringify(frozenContext), session)
}

export async function previewGalleryChanges(event: IIPCEvent, selection: BulkInput[]) {
  inputs(selection)
  const owner = previewOwner(event.sender)
  const { generation } = owner
  const { candidates, adapter } = await createGalleryAdapter(selection, GalleryDB.getInstance())
  return owner.remember(generation, 'gallery', await BulkChangeSession.preview(randomUUID(), candidates, adapter))
}

export function bulkChangeStatus(event: IIPCEvent, id: string) {
  const entry = owners.get(event.sender)?.sessions.get(id)
  if (!entry || entry.releaseAfterRun) return null
  entry.idleTimer?.refresh()
  return entry.session.snapshot()
}

export async function commitBulkChanges(event: IIPCEvent, id: string, policy: BulkPolicy, retryFailed: boolean) {
  if (!isBulkPolicy(policy) || typeof retryFailed !== 'boolean') throw new Error('Invalid commit policy')
  const owner = owners.get(event.sender)
  const entry = owner?.sessions.get(id)
  if (!owner || !entry || entry.releaseAfterRun) throw new Error('Bulk preview is no longer available')
  const { session, scope } = entry
  if (entry.run) return entry.run
  if (busyScopes.has(scope)) throw new Error('Another bulk change is running in this destination')
  busyScopes.add(scope)
  clearTimeout(entry.idleTimer)
  entry.idleTimer = undefined
  try {
    entry.run = session.run(policy, retryFailed)
    return await entry.run
  } finally {
    busyScopes.delete(scope)
    entry.run = undefined
    if (entry.releaseAfterRun) owner.remove(entry)
    else owner.startIdleTimer(entry)
  }
}

export function discardBulkChanges(event: IIPCEvent, id: string, releaseAfterRun = false) {
  const owner = owners.get(event.sender)
  const entry = owner?.sessions.get(id)
  if (!owner || !entry) return true
  if (entry.run) {
    // An unmounted page can relinquish its results without interrupting remote writes.
    if (releaseAfterRun === true) entry.releaseAfterRun = true
    return releaseAfterRun === true
  }
  return owner.remove(entry)
}
