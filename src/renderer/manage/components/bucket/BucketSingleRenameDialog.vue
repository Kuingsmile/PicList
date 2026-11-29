<template>
  <CustomModal
    v-model:visible="visible"
    :title="t('pages.manage.bucket.renameFile')"
    :description="file?.fileName"
    width="480px"
    height="auto"
    :initial-focus="input"
    :close-disabled="busy"
  >
    <form class="flex flex-col gap-3 p-5" @submit.prevent="submit">
      <label class="flex flex-col gap-1 text-sm text-secondary">
        {{ t('common.fileTable.name') }}
        <input
          ref="input"
          v-model="name"
          type="text"
          spellcheck="false"
          :disabled="locked || busy"
          class="rounded-md border border-border bg-bg-secondary px-3 py-2 text-main focus-visible:focus-ring"
          @focus="input?.select()"
          @input="error = ''"
        />
      </label>
      <CustomSwitch
        v-if="extension"
        :model-value="editExtension"
        :title="t('pages.manage.bucket.editExtension')"
        small
        tighter
        no-border
        :disabled="locked || busy"
        @update:model-value="toggleExtension"
      />
      <p v-if="error || workflow.error.value" class="m-0 text-sm text-danger" role="alert">
        {{ error || workflow.error.value }}
      </p>
    </form>
    <template #footer>
      <CustomButton type="secondary" :text="t('common.cancel')" :disabled="busy" @click="visible = false" />
      <CustomButton
        :text="locked ? t('common.bulk.retry') : t('pages.manage.bucket.renameFile')"
        :loading="busy"
        :disabled="!name || targetName === file?.fileName"
        @click="submit"
      />
    </template>
  </CustomModal>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import CustomSwitch from '@/components/common/CustomSwitch.vue'
import { useBulkChanges } from '@/composables/useBulkChanges'
import { type BucketCacheScope, invalidateBucketPaths } from '@/manage/services/bucketDatabase'
import type { BucketFile } from '@/manage/types/bucket'
import { splitFileName } from '@/manage/utils/fileName'
import type { BulkContext } from '#/bulkChanges'
import { IRPCActionType } from '#/constants/rpcActions'

const { t } = useI18n()
const visible = ref(false)
const input = useTemplateRef('input')
const file = shallowRef<BucketFile>()
const name = ref('')
const editExtension = ref(false)
const error = ref('')
let context: BulkContext
let cache: BucketCacheScope
const extension = computed(() => splitFileName(file.value?.fileName ?? '').extension)
const targetName = computed(() => name.value + (editExtension.value ? '' : extension.value))
const workflow = useBulkChanges(async snapshot => {
  if (snapshot.outcomes[0].attempts)
    await invalidateBucketPaths(cache, ['/' + snapshot.plan.items[0].source.replace(/^\/+/, '')])
})
const busy = computed(() => workflow.building.value || workflow.busy.value)
const locked = computed(() => !!workflow.snapshot.value?.committed)

function open(item: BucketFile, location: BulkContext, cacheScope: BucketCacheScope) {
  if (busy.value || workflow.snapshot.value) return
  file.value = item
  context = location
  cache = cacheScope
  name.value = splitFileName(item.fileName).baseName
  editExtension.value = false
  error.value = ''
  workflow.error.value = ''
  visible.value = true
}

function toggleExtension(edit: boolean) {
  if (edit) name.value += extension.value
  else name.value = splitFileName(name.value).baseName
  editExtension.value = edit
  error.value = ''
}

async function submit() {
  if (!file.value || !visible.value || busy.value || targetName.value === file.value.fileName) return
  if (!name.value.trim() || ['.', '..'].includes(targetName.value) || /[/\\]/.test(targetName.value)) {
    error.value = t('common.bulk.issue.invalid-target')
    return
  }
  if (!locked.value) {
    const source = file.value.key
    const target = source.slice(0, source.lastIndexOf('/') + 1) + targetName.value
    if (!(await workflow.preview(IRPCActionType.BULK_PREVIEW_REMOTE_RENAME, context, [{ id: source, source, target }])))
      return
    const issue = workflow.snapshot.value!.plan.items[0].issues[0]
    if (issue) {
      error.value = t(`common.bulk.issue.${issue}`)
      await workflow.discard()
      return
    }
    workflow.policy.value = 'abort'
  }
  await workflow.execute(locked.value)
  const outcome = workflow.snapshot.value?.outcomes[0]
  if (outcome?.error) {
    error.value = t(`common.bulk.error.${outcome.error}`)
    if (outcome.stage !== 'copied') await workflow.discard()
  }
}

watch(
  () => !busy.value && workflow.snapshot.value?.outcomes[0].status === 'succeeded',
  succeeded => {
    if (succeeded) visible.value = false
  },
)
watch(visible, show => {
  if (!show && workflow.snapshot.value) void workflow.discard()
})
defineExpose({ open })
</script>
