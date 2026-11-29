<template>
  <CustomModal
    v-model:visible="visible"
    :title="t('pages.manage.main.newBucket')"
    :description="`${providerName} · ${alias}`"
    width="600px"
    height="auto"
  >
    <div class="flex flex-col gap-4 p-5">
      <template v-for="option in form.options" :key="option">
        <SettingCard :p1="form.configOptions[option].component === 'switch'">
          <CustomInput
            v-if="form.configOptions[option].component === 'input'"
            v-model.trim="values[option]"
            type="text"
            :title="form.configOptions[option].description"
            :placeholder="form.configOptions[option].placeholder"
          >
            <template v-if="provider === 'tcyun'" #input-extra>
              <span
                class="absolute top-0.5 right-0.5 bottom-0.5 flex cursor-not-allowed items-center rounded-r-md border-l border-border bg-bg-tertiary px-3 font-mono text-sm text-secondary"
                >{{ '-' + appId }}</span
              >
            </template>
          </CustomInput>
          <CustomSwitch
            v-if="form.configOptions[option].component === 'switch'"
            v-model="values[option]"
            :title="form.configOptions[option].description"
            small
            no-border
          />
          <SingleSelect
            v-if="form.configOptions[option].component === 'select'"
            v-model="values[option]"
            :title="form.configOptions[option].description"
            :select-list="
              Object.keys(form.configOptions[option].options).map(value => ({
                value,
                label: form.configOptions[option].options[value],
              }))
            "
            :fronticon="false"
          />
        </SettingCard>
      </template>
    </div>
    <template #footer>
      <CustomButton type="secondary" :text="t('common.cancel')" @click="visible = false" />
      <CustomButton
        :icon="PlusIcon"
        :text="t('common.submit')"
        :loading="isCreatingBucket"
        @click="createNewBucket()"
      />
    </template>
  </CustomModal>
</template>

<script setup lang="ts">
import { PlusIcon } from '@lucide/vue'
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import CustomButton from '@/components/common/CustomButton.vue'
import CustomInput from '@/components/common/CustomInput.vue'
import CustomModal from '@/components/common/CustomModal.vue'
import CustomSwitch from '@/components/common/CustomSwitch.vue'
import SettingCard from '@/components/common/SettingCard.vue'
import SingleSelect from '@/components/common/SingleSelect.vue'
import useMessage from '@/composables/useMessage'
import { getNewBucketConfig } from '@/manage/utils/newBucketConfig'
import { rendererIpc } from '@/services/rendererIpc'
import { IRPCActionType } from '#/constants/rpcActions'

const {
  provider,
  alias,
  providerName,
  appId = '',
} = defineProps<{
  provider: string
  alias: string
  providerName: string
  appId?: string
}>()
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ created: [] }>()
const { t } = useI18n()
const message = useMessage()
const form = computed(() => getNewBucketConfig(t)[provider])
const values: IStringKeyMap = reactive({})
const isCreatingBucket = ref(false)
let unmounted = false
onBeforeUnmount(() => {
  unmounted = true
})
watch(
  visible,
  open => {
    if (open) Object.assign(values, getNewBucketConfigResult())
  },
  { immediate: true },
)

function getNewBucketConfigResult(): IStringKeyMap {
  const configOptions = form.value.configOptions
  return Object.keys(configOptions).reduce((result, key) => {
    const defaultValue = configOptions[key].default
    const resultValue = values[key]
    const value = typeof resultValue === 'string' ? resultValue.trim() : resultValue

    result[key] = value === '' || value === undefined || value === null ? (defaultValue ?? '') : value

    return result
  }, {} as IStringKeyMap)
}

async function createNewBucket() {
  if (isCreatingBucket.value) return
  isCreatingBucket.value = true
  const configOptions = form.value.configOptions
  const resultMap = getNewBucketConfigResult()

  try {
    for (const key of Object.keys(configOptions)) {
      const option = configOptions[key]
      const value = resultMap[key]
      const rules = option.rule || []
      const requiredRule = rules.find((rule: { required?: boolean }) => rule.required)
      if ((option.required || requiredRule) && value === '') {
        throw new Error(requiredRule?.message || t('pages.configForm.fieldRequired', { name: option.description }))
      }
      for (const rule of rules) {
        if (rule.validator) {
          await new Promise<void>((resolve, reject) => {
            rule.validator(rule, value, (error?: Error) => (error ? reject(error) : resolve()))
          })
        }
      }
    }
    if (unmounted || !visible.value) return
    if (provider === 'tcyun') resultMap.BucketName = `${resultMap.BucketName}-${appId}`
    const result = await rendererIpc.triggerRPC<ICreateBucketResult>(
      IRPCActionType.MANAGE_CREATE_BUCKET,
      alias,
      resultMap,
    )
    if (unmounted) return
    if (result === true) {
      message.success(t('pages.manage.main.createSuccess'))
      visible.value = false
      emit('created')
    } else {
      const errorKeys = {
        create: 'pages.manage.main.createFailedDetail',
        'public-access': 'pages.manage.main.createPublicAccessFailed',
        acl: 'pages.manage.main.createAclFailed',
      }
      message.error(
        result && typeof result === 'object'
          ? t(errorKeys[result.stage], { error: result.error })
          : t('pages.manage.main.createFailed'),
      )
    }
  } catch (error) {
    if (!unmounted) message.error(error instanceof Error ? error.message : t('pages.manage.main.createFailed'))
  } finally {
    isCreatingBucket.value = false
  }
}
</script>
