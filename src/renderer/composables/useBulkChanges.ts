import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useMessage } from '@/composables/useMessage'
import { rendererIpc } from '@/services/rendererIpc'
import type { BulkPolicy, BulkSnapshot } from '#/bulkChanges'
import { IRPCActionType } from '#/constants/rpcActions'

export function useBulkChanges(afterRun: (snapshot: BulkSnapshot) => Promise<void>) {
  const { t } = useI18n()
  const message = useMessage()
  const snapshot = shallowRef<BulkSnapshot>()
  const visible = ref(false)
  const building = ref(false)
  const submitting = ref(false)
  const uncertain = ref(false)
  const error = ref('')
  const policy = ref<BulkPolicy | ''>('')
  const discarding = ref(false)
  const busy = computed(() => discarding.value || submitting.value || uncertain.value || !!snapshot.value?.running)
  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  let statusRequest = 0
  let refreshed = ''

  async function release(id: string) {
    try {
      await rendererIpc.triggerRPC(IRPCActionType.BULK_CHANGES_DISCARD, id, true)
    } catch {
      // The main process also cleans up abandoned previews.
    }
  }

  async function accept(result: BulkSnapshot | undefined) {
    if (disposed) return
    if (!result || result.plan.id !== snapshot.value?.plan.id) throw new Error('Missing bulk results')
    snapshot.value = result
    uncertain.value = false
    if (!result.running && result.committed) {
      const revision = JSON.stringify(result.outcomes)
      if (refreshed !== revision) {
        refreshed = revision
        try {
          await afterRun(result)
        } catch {
          if (snapshot.value?.plan.id === result.plan.id && refreshed === revision) {
            refreshed = ''
            error.value = t('common.bulk.refreshFailed')
          }
        }
      }
    }
  }

  async function refresh() {
    if (!snapshot.value || disposed || discarding.value) return
    const request = ++statusRequest
    try {
      const result = await rendererIpc.triggerRPC<BulkSnapshot | null>(
        IRPCActionType.BULK_CHANGES_STATUS,
        snapshot.value.plan.id,
      )
      if (request !== statusRequest || disposed) return
      if (result === null) {
        snapshot.value = undefined
        visible.value = false
        uncertain.value = false
        message.warning(t('common.bulk.previewExpired'))
        return
      }
      if (result?.committed) error.value = ''
      await accept(result)
    } catch {
      if (request === statusRequest && !disposed) error.value = t('common.bulk.connectionFailed')
    }
  }

  function poll() {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      await refresh()
      if (!disposed && busy.value) poll()
    }, 750)
  }

  async function preview(action: string, ...args: unknown[]) {
    if (busy.value || building.value || snapshot.value) return false
    building.value = true
    error.value = ''
    try {
      const result = await rendererIpc.triggerRPC<BulkSnapshot>(action, ...args)
      if (!result) throw new Error('Missing bulk preview')
      if (disposed) {
        await release(result.plan.id)
        return false
      }
      snapshot.value = result
      policy.value = ''
      refreshed = ''
      visible.value = true
      return true
    } catch {
      error.value = t('common.bulk.previewFailed')
      return false
    } finally {
      building.value = false
    }
  }

  async function execute(retryFailed = false) {
    if (!snapshot.value || !policy.value || busy.value) return
    statusRequest++
    submitting.value = true
    uncertain.value = true
    error.value = ''
    poll()
    try {
      const result = await rendererIpc.triggerRPC<BulkSnapshot>(
        IRPCActionType.BULK_CHANGES_COMMIT,
        snapshot.value.plan.id,
        policy.value,
        retryFailed,
      )
      statusRequest++
      await accept(result)
    } catch {
      error.value = t('common.bulk.connectionFailed')
      await refresh()
    } finally {
      submitting.value = false
      if (!busy.value) clearTimeout(timer)
    }
  }

  async function discard() {
    if (!snapshot.value || busy.value) return
    discarding.value = true
    statusRequest++
    try {
      if (!(await rendererIpc.triggerRPC<boolean>(IRPCActionType.BULK_CHANGES_DISCARD, snapshot.value.plan.id))) return
      snapshot.value = undefined
      visible.value = false
      error.value = ''
    } catch {
      error.value = t('common.bulk.connectionFailed')
    } finally {
      discarding.value = false
    }
  }

  function reopen() {
    if (!snapshot.value) return false
    visible.value = true
    return true
  }

  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timer)
    if (snapshot.value) void release(snapshot.value.plan.id)
    snapshot.value = undefined
  })

  return { snapshot, visible, building, busy, error, policy, preview, execute, refresh, discard, reopen }
}
