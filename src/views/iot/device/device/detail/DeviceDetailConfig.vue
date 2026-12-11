<template>
  <div>
    <el-alert
      title="支持远程更新设备的配置文件(JSON 格式)，可以在下方编辑配置模板，对设备的系统参数、网络参数等进行远程配置。配置完成后，需点击「保存」按钮。"
      type="info"
      show-icon
      class="my-4"
    />

    <Vue3Jsoneditor
      v-model="config"
      height="500px"
      :options="editorOptions"
      v-loading.fullscreen.lock="loading"
      @error="onError"
    />
    <div class="mt-5 text-center">
      <el-button type="primary" @click="saveConfig" :disabled="hasJsonError" :loading="loading">
        保 存
      </el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Vue3Jsoneditor from 'v3-jsoneditor/src/Vue3Jsoneditor.vue'
import { DeviceApi, DeviceVO } from '@/api/iot/device/device'
import { jsonParse } from '@/utils'

const props = defineProps<{
  device: DeviceVO
}>()

const emit = defineEmits<{
  (e: 'success'): void
}>()

const message = useMessage()
const loading = ref(false)
const config = ref<any>({})
const hasJsonError = ref(false)

watchEffect(() => {
  config.value = jsonParse(props.device.config)
})

const editorOptions = computed(() => ({
  mainMenuBar: true,
  navigationBar: true,
  statusBar: true,
  mode: 'code'
}))

const saveConfig = async () => {
  if (hasJsonError.value) {
    message.error('JSON格式错误，请修正后再提交！')
    return
  }
  await updateDeviceConfig()
}

const updateDeviceConfig = async () => {
  try {
    loading.value = true
    await DeviceApi.updateDevice({
      id: props.device.id,
      config: JSON.stringify(config.value)
    } as DeviceVO)
    message.success('更新成功！')
    emit('success')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const onError = (e: any) => {
  console.log('onError', e)
  hasJsonError.value = true
}
</script>

<style scoped>
:deep(.jsoneditor-poweredBy) {
  display: none;
}
</style>
