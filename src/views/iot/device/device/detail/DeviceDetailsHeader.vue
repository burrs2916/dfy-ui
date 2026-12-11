<template>
  <ContentWrap>
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <el-button link type="primary" @click="goBack">
          <Icon class="mr-1" icon="ep:arrow-left" />
          返回
        </el-button>
      </div>
      <el-button @click="openForm('update', props.device.id)" v-hasPermi="['iot:device:update']">
        <Icon class="mr-1" icon="ep:edit" />
        编辑
      </el-button>
    </div>
  </ContentWrap>
  <DeviceForm ref="formRef" @success="emit('refresh')" />
</template>

<script setup lang="ts">
import DeviceForm from '@/views/iot/device/device/DeviceForm.vue'
import { DeviceVO } from '@/api/iot/device/device'

const props = defineProps<{ device: DeviceVO; loading?: boolean }>()
const emit = defineEmits(['refresh'])
const router = useRouter()

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const goBack = () => {
  router.push({ name: 'IoTDevice' })
}
</script>
