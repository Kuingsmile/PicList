<template>
  <CustomModal
    v-model:visible="visible"
    width="520px"
    height="auto"
    :title="t('pages.manage.bucket.createFolder')"
    :description="locationLabel"
  >
    <form class="p-5" @submit.prevent="confirmCreateFolder">
      <CustomInput
        v-model="newFolderName"
        :title="t('pages.manage.bucket.inputFolderTitle')"
        :placeholder="t('pages.manage.bucket.inputFolderTitle')"
      />
    </form>
    <template #footer>
      <CustomButton type="secondary" :text="t('common.cancel')" @click="visible = false" />
      <CustomButton
        :icon="FolderPlusIcon"
        :disabled="!newFolderName.trim()"
        :text="t('common.confirm')"
        @click="confirmCreateFolder"
      />
    </template>
  </CustomModal>
</template>

<script setup lang="ts">
import { FolderPlusIcon } from '@lucide/vue'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomInput from '@/components/common/CustomInput.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import useMessage from '@/composables/useMessage'
import { type BucketCacheScope, invalidateBucketPaths } from '@/manage/services/bucketDatabase'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'
import { trimPath } from '#/utils/url'

const { configMap, prefix, domain, locationLabel, cacheScope } = defineProps<{
  configMap: Record<string, any>
  prefix: string
  domain: string
  locationLabel: string
  cacheScope: () => BucketCacheScope
}>()
const visible = defineModel<boolean>('visible', { required: true })
const { t } = useI18n()
const message = useMessage()
const newFolderName = ref('')
watch(visible, open => {
  if (open) newFolderName.value = ''
})

async function confirmCreateFolder() {
  const value = newFolderName.value.trim()
  if (!visible.value || !value) {
    return
  }

  visible.value = false

  try {
    const folderName = trimPath(value)
    if (!folderName) return
    const param = {
      bucketName: configMap.bucketName,
      region: configMap.bucketConfig.Location,
      key: prefix.slice(1) + folderName + '/',
      githubBranch: domain,
    }
    const cache = cacheScope()
    const folderPath = prefix + folderName
    const res = await rendererIpc.triggerRPC<any>(IRPCActionType.MANAGE_CREATE_BUCKET_FOLDER, configMap.alias, param)
    if (res) {
      await invalidateBucketPaths(cache, [folderPath])
      message.success(t('pages.manage.bucket.createSuccess'))
    } else {
      message.error(t('pages.manage.bucket.createFailed'))
    }
  } catch (_error) {
    message.error(t('pages.manage.bucket.createFailed'))
  }
}
</script>
