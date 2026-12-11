<template>
  <DeviceDetailsHeader :loading="loading" :device="device" @refresh="getDeviceData" />
  <ContentWrap class="mt-10px">
    <el-descriptions :column="5" border>
      <el-descriptions-item label="设备标识">
        <div class="flex items-center justify-between">
          <span class="font-mono">{{ device.deviceKey }}</span>
          <el-button size="small" text type="primary" @click="copyToClipboard(device.deviceKey)">
            <Icon icon="ep:document-copy" class="mr-1" />
            复制
          </el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="产品编码">
        <span>{{ device.productCode }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="边缘节点">
        <span>{{ device.nodeId }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="协议实例">
        <span>{{ device.protocolInstanceCode || '-' }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="序列号">
        <span>{{ device.serialNumber || '-' }}</span>
      </el-descriptions-item>
    </el-descriptions>
  </ContentWrap>
  <el-col class="mt-10px">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="设备信息" name="info">
        <DeviceDetailsInfo v-if="activeTab === 'info'" :device="device" :product="product" />
      </el-tab-pane>
      <el-tab-pane label="物模型数据" name="model">
        <DeviceDetailsModel v-if="activeTab === 'model'" :device="device" :product="product" />
      </el-tab-pane>
      <el-tab-pane label="设备日志" name="log">
        <DeviceDetailsLog v-if="activeTab === 'log'" :device-key="device.deviceKey" />
      </el-tab-pane>
      <el-tab-pane label="设备配置" name="config">
        <DeviceDetailConfig
          v-if="activeTab === 'config'"
          :device="device"
          @success="getDeviceData"
        />
      </el-tab-pane>
    </el-tabs>
  </el-col>
</template>
<script lang="ts" setup>
import { useTagsViewStore } from '@/store/modules/tagsView'
import { DeviceApi, DeviceVO } from '@/api/iot/device/device'
import { ProductApi, ProductVO } from '@/api/iot/product/product'
import DeviceDetailsHeader from './DeviceDetailsHeader.vue'
import DeviceDetailsInfo from './DeviceDetailsInfo.vue'
import DeviceDetailsModel from './DeviceDetailsModel.vue'
import DeviceDetailsLog from './DeviceDetailsLog.vue'
import DeviceDetailConfig from './DeviceDetailConfig.vue'

defineOptions({ name: 'IoTDeviceDetail' })

const route = useRoute()
const message = useMessage()
const id = route.params.id
const loading = ref(true)
const device = ref<DeviceVO>({} as DeviceVO)
const product = ref<ProductVO>({} as ProductVO)
const activeTab = ref('info')

const getDeviceData = async () => {
  loading.value = true
  try {
    device.value = await DeviceApi.getDevice(id as unknown as number)
    if (device.value.productCode) {
      const products = (await ProductApi.getSimpleProductList()) as ProductVO[]
      product.value =
        products.find((p: ProductVO) => p.productCode === device.value.productCode) ||
        ({} as ProductVO)
    }
  } finally {
    loading.value = false
  }
}

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    message.success('复制成功')
  } catch (error) {
    message.error('复制失败')
  }
}

const { delView } = useTagsViewStore()
const { currentRoute } = useRouter()
onMounted(async () => {
  if (!id) {
    message.warning('参数错误，设备ID不能为空！')
    delView(unref(currentRoute))
    return
  }
  await getDeviceData()
  activeTab.value = (route.query.tab as string) || 'info'
})
</script>

<style scoped>
.font-mono {
  font-family: 'Courier New', Courier, monospace;
  font-weight: 600;
}
</style>
