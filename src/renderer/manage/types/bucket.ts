import type { Ref } from 'vue'

export type { ListedFile as BucketFile } from '#/listing'

export type ISortTypeList = 'name' | 'size' | 'time' | 'ext' | 'check' | 'init' | 'provider' | 'status'

export interface BucketLocation {
  configMap: Ref<Record<string, any>>
  currentPrefix: Ref<string>
  currentPicBedName: Ref<string>
  currentCustomDomain: Ref<string>
}

export interface BucketViewLifecycle {
  getGeneration: () => number
  isDisposed: () => boolean
}
