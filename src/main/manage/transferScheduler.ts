import { createHash } from 'node:crypto'

import type { TransferFailure, TransferListKind, TransferOutcome } from '#/types/transferTasks'

export type { TransferFailure, TransferOutcome } from '#/types/transferTasks'

export const transferAccountId = (provider: string, account: unknown) =>
  `${provider}:${createHash('sha256')
    .update(JSON.stringify([account]))
    .digest('hex')}`

export interface TransferLimits {
  globalConcurrency: number
  accountConcurrency: number
  memoryBytes: number
  multipartConcurrency: number
}

export const DEFAULT_TRANSFER_LIMITS: TransferLimits = {
  globalConcurrency: 4,
  accountConcurrency: 2,
  memoryBytes: 256 * 1024 * 1024,
  multipartConcurrency: 2,
}

// Only these known reasons may be exposed in the task list. SDK errors often contain secrets.
export class TransferError extends Error {
  constructor(readonly reason: TransferFailure) {
    super(reason)
  }
}

export interface TransferResources {
  slots: number
  memoryBytes: number
  partSize?: number
}

export interface TransferContext extends TransferResources {
  signal: AbortSignal
  beginCommit: () => void
}

interface TransferJob<K extends TransferListKind = TransferListKind> {
  kind: K
  id: string
  accountId: string
  accountConcurrency?: number
  prepare?: () => Promise<void>
  resources: (limits: TransferLimits) => TransferResources
  run: (context: TransferContext) => Promise<void>
  signal?: AbortSignal
  onStart?: () => void
  onCancel?: () => void
  onFinish?(outcome: TransferOutcome<K>): void
}

interface PendingTransfer {
  job: TransferJob
  queue: TransferQueue
  controller: AbortController
  resolve: (outcome: TransferOutcome) => void
  detach: () => void
  committing?: boolean
  resources?: TransferResources
  prepared?: boolean
}

interface TransferQueue {
  accountId: string
  accountConcurrency?: number
  waiting: Set<PendingTransfer>
  blocked: Set<PendingTransfer>
  minBlockedSlots: number
  minBlockedMemory: number
  preparing?: PendingTransfer
}

const positiveInteger = (value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1 ? Math.min(max, Math.floor(value)) : fallback

export class TransferScheduler {
  private limits: TransferLimits
  // Group consecutive submissions with the same account cap, preserving order across batches.
  private pending = new Set<TransferQueue>()
  private lastQueue?: TransferQueue
  private preparing = 0
  private jobs = new Map<string, PendingTransfer>()
  private accounts = new Map<string, number>()
  private activeSlots = 0
  private activeMemory = 0
  private drainScheduled = false
  private closing = false
  private shutdownWaiters: (() => void)[] = []

  constructor(limits: Partial<TransferLimits> = {}) {
    this.limits = { ...DEFAULT_TRANSFER_LIMITS }
    this.configure(limits)
  }

  configure(limits: Partial<TransferLimits>): void {
    const next = { ...this.limits, ...limits }
    this.limits = {
      globalConcurrency: positiveInteger(next.globalConcurrency, DEFAULT_TRANSFER_LIMITS.globalConcurrency, 64),
      accountConcurrency: positiveInteger(next.accountConcurrency, DEFAULT_TRANSFER_LIMITS.accountConcurrency, 64),
      memoryBytes: positiveInteger(next.memoryBytes, DEFAULT_TRANSFER_LIMITS.memoryBytes),
      multipartConcurrency: positiveInteger(
        next.multipartConcurrency,
        DEFAULT_TRANSFER_LIMITS.multipartConcurrency,
        64,
      ),
    }
    // Running transfers keep their reservations; lower limits only affect subsequent admission.
    for (const queue of this.pending) {
      if (!queue.blocked.size) continue
      queue.waiting = new Set([...queue.blocked, ...queue.waiting])
      queue.blocked.clear()
    }
    this.requestDrain()
  }

  schedule<K extends TransferListKind>(job: TransferJob<K>): Promise<TransferOutcome<K>>
  schedule(job: TransferJob): Promise<TransferOutcome> {
    if (this.jobs.has(job.id)) throw new Error('Transfer ID is already active')
    return new Promise(resolve => {
      let queue = this.lastQueue
      if (!queue || queue.accountId !== job.accountId || queue.accountConcurrency !== job.accountConcurrency) {
        queue = {
          accountId: job.accountId,
          accountConcurrency: job.accountConcurrency,
          waiting: new Set(),
          blocked: new Set(),
          minBlockedSlots: Infinity,
          minBlockedMemory: Infinity,
        }
        this.lastQueue = queue
        this.pending.add(queue)
      }
      const transfer: PendingTransfer = { job, queue, controller: new AbortController(), resolve, detach: () => {} }
      this.jobs.set(job.id, transfer)
      queue.waiting.add(transfer)
      const cancel = () => this.cancel(job.id)
      job.signal?.addEventListener('abort', cancel, { once: true })
      transfer.detach = () => job.signal?.removeEventListener('abort', cancel)
      if (job.signal?.aborted || this.closing) cancel()
      else this.requestDrain()
    })
  }

  cancel(id: string): boolean {
    const transfer = this.jobs.get(id)
    if (!transfer || transfer.committing || transfer.controller.signal.aborted) return false
    transfer.controller.abort()
    try {
      transfer.job.onCancel?.()
    } catch {
      // A status observer must not prevent cancellation or retain its reservation.
      console.error('Transfer cancellation status update failed')
    }
    if (!transfer.resources && transfer.queue.preparing !== transfer) {
      this.dequeue(transfer)
      this.finish(transfer, { success: false, status: 'canceled', reason: 'aborted' })
    }
    // Never release an active reservation on abort alone. The provider must settle and close its inputs.
    return true
  }

  shutdown(): Promise<void> {
    this.closing = true
    // Abort queued jobs before providers settle so shutdown can never admit more work.
    for (const id of this.jobs.keys()) this.cancel(id)
    if (!this.jobs.size) return Promise.resolve()
    return new Promise(resolve => this.shutdownWaiters.push(resolve))
  }

  private finish(transfer: PendingTransfer, outcome: TransferOutcome): void {
    this.jobs.delete(transfer.job.id)
    transfer.detach()
    try {
      transfer.job.onFinish?.(outcome)
    } catch {
      // Always settle and admit the next job even if its UI/persistence observer failed.
      console.error('Transfer completion status update failed')
    } finally {
      transfer.resolve(outcome)
      if (!this.jobs.size) {
        for (const resolve of this.shutdownWaiters.splice(0)) resolve()
      }
    }
  }

  private dequeue(transfer: PendingTransfer): void {
    const { queue } = transfer
    queue.waiting.delete(transfer)
    queue.blocked.delete(transfer)
    if (!queue.waiting.size && !queue.blocked.size) {
      this.pending.delete(queue)
      if (queue === this.lastQueue) this.lastQueue = undefined
    }
  }

  private requestDrain(): void {
    if (this.drainScheduled || this.closing || !this.pending.size) return
    this.drainScheduled = true
    queueMicrotask(() => {
      this.drainScheduled = false
      this.drain()
    })
  }

  private async prepare(transfer: PendingTransfer): Promise<void> {
    const { queue } = transfer
    queue.preparing = transfer
    this.preparing++
    try {
      await transfer.job.prepare!()
      transfer.controller.signal.throwIfAborted()
      transfer.prepared = true
    } catch (error) {
      this.dequeue(transfer)
      this.finish(
        transfer,
        transfer.controller.signal.aborted
          ? { success: false, status: 'canceled', reason: 'aborted' }
          : { success: false, status: 'failed', reason: error instanceof TransferError ? error.reason : 'file' },
      )
    } finally {
      queue.preparing = undefined
      this.preparing--
      this.requestDrain()
    }
  }

  private drain(): void {
    for (const queue of this.pending) {
      if (this.closing || this.activeSlots >= this.limits.globalConcurrency) break
      const accountLimit = Math.min(
        this.limits.accountConcurrency,
        positiveInteger(queue.accountConcurrency, this.limits.accountConcurrency, 64),
      )
      this.drainCandidates(queue, queue.blocked, accountLimit)
      this.drainCandidates(queue, queue.waiting, accountLimit)
    }
  }

  private drainCandidates(queue: TransferQueue, candidates: Set<PendingTransfer>, accountLimit: number): void {
    for (const transfer of candidates) {
      const accountSlots = this.accounts.get(queue.accountId) ?? 0
      const slots = Math.min(this.limits.globalConcurrency - this.activeSlots, accountLimit - accountSlots)
      const memory = this.limits.memoryBytes - this.activeMemory
      if (this.closing || slots <= 0) break
      // A new stat or submission cannot unblock jobs whose smallest reservation still won't fit.
      if (candidates === queue.blocked && (slots < queue.minBlockedSlots || memory < queue.minBlockedMemory)) break
      const { job } = transfer
      if (job.prepare && !transfer.prepared) {
        // Size one file at a time per queue. Other accounts can run while its stat is in flight.
        if (!queue.preparing && this.preparing < this.limits.globalConcurrency) void this.prepare(transfer)
        break
      }
      let resources: TransferResources
      try {
        resources = job.resources({ ...this.limits, accountConcurrency: accountLimit })
        if (!Number.isSafeInteger(resources.memoryBytes) || resources.memoryBytes < 0) throw new TransferError('memory')
        if (resources.memoryBytes > this.limits.memoryBytes) throw new TransferError('memory')
        if (
          !Number.isInteger(resources.slots) ||
          resources.slots < 1 ||
          resources.slots > Math.min(accountLimit, this.limits.globalConcurrency)
        ) {
          throw new TransferError('unsupported')
        }
      } catch (error) {
        this.dequeue(transfer)
        this.finish(transfer, {
          success: false,
          status: 'failed',
          reason: error instanceof TransferError ? error.reason : 'file',
        })
        continue
      }
      if (resources.slots > slots || resources.memoryBytes > memory) {
        if (candidates === queue.waiting) {
          queue.waiting.delete(transfer)
          queue.minBlockedSlots = Math.min(queue.blocked.size ? queue.minBlockedSlots : Infinity, resources.slots)
          queue.minBlockedMemory = Math.min(
            queue.blocked.size ? queue.minBlockedMemory : Infinity,
            resources.memoryBytes,
          )
          queue.blocked.add(transfer)
        }
        continue
      }
      this.dequeue(transfer)
      transfer.resources = resources
      this.activeSlots += resources.slots
      this.activeMemory += resources.memoryBytes
      this.accounts.set(job.accountId, accountSlots + resources.slots)
      void this.run(transfer)
    }
  }

  private async run(transfer: PendingTransfer): Promise<void> {
    const { job, controller, resources } = transfer
    let outcome: TransferOutcome = { success: true, status: job.kind === 'download' ? 'downloaded' : 'uploaded' }
    try {
      job.onStart?.()
      controller.signal.throwIfAborted()
      await job.run({
        ...resources!,
        signal: controller.signal,
        beginCommit: () => {
          controller.signal.throwIfAborted()
          transfer.committing = true
        },
      })
    } catch (error) {
      outcome = { success: false, status: 'failed', reason: error instanceof TransferError ? error.reason : 'provider' }
    }
    if (controller.signal.aborted) outcome = { success: false, status: 'canceled', reason: 'aborted' }
    this.activeSlots -= resources!.slots
    this.activeMemory -= resources!.memoryBytes
    const remaining = this.accounts.get(job.accountId)! - resources!.slots
    if (remaining) this.accounts.set(job.accountId, remaining)
    else this.accounts.delete(job.accountId)
    this.finish(transfer, outcome)
    this.requestDrain()
  }
}

export const transferScheduler = new TransferScheduler()
