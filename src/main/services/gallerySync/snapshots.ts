import path from 'node:path'

import fs from 'fs-extra'

import type { GallerySyncSnapshot } from '#/types/gallerySync'

import { readJournal, stateDir } from './storage'

export function readSnapshots(root: string): GallerySyncSnapshot[] {
  const directory = path.join(stateDir(root), 'snapshots')
  const snapshots: GallerySyncSnapshot[] = []
  if (!fs.existsSync(directory)) return snapshots
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    try {
      const { id, status, watermark } = readJournal(root, entry.name)
      snapshots.push({ id, status, watermark })
    } catch {
      // Only snapshots with a readable, valid journal can be listed.
    }
  }
  return snapshots.sort((a, b) => b.watermark - a.watermark || b.id.localeCompare(a.id))
}

export function canDeleteSnapshot(snapshot: GallerySyncSnapshot, protectedIds: ReadonlySet<string>): boolean {
  return !protectedIds.has(snapshot.id) && (snapshot.status === 'committed' || snapshot.status === 'rolled-back')
}

export function snapshotsToPrune(
  newestFirst: readonly GallerySyncSnapshot[],
  protectedIds: ReadonlySet<string>,
  retentionLimit: number,
): GallerySyncSnapshot[] {
  return newestFirst.filter(snapshot => canDeleteSnapshot(snapshot, protectedIds)).slice(retentionLimit)
}

export async function directorySize(directory: string): Promise<number> {
  const entries = await fs.readdir(directory, { withFileTypes: true })
  const sizes = await Promise.all(
    entries.map(async entry => {
      const file = path.join(directory, entry.name)
      if (entry.isDirectory()) return directorySize(file)
      return entry.isFile() ? (await fs.stat(file)).size : 0
    }),
  )
  return sizes.reduce((sum, size) => sum + size, 0)
}
