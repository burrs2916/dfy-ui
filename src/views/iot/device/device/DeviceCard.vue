<template>
  <el-card
    class="h-full transition-colors relative overflow-hidden device-card"
    :body-style="{ padding: '0' }"
    @click="emit('detail', device.id)"
  >
    <div
      class="absolute top-0 left-0 right-0 h-[50px] pointer-events-none"
      :class="[
        device.state === DeviceStateEnum.ONLINE
          ? 'bg-gradient-to-b from-[#eefaff] to-transparent'
          : 'bg-gradient-to-b from-[#fff1f1] to-transparent'
      ]"
    ></div>
    <div class="p-4 relative">
      <div class="flex items-center mb-3">
        <div class="mr-2.5 flex items-center">
          <el-image :src="getProductIcon(device.productCode)" class="w-[18px] h-[18px]" />
        </div>
        <div class="text-[16px] font-600 flex-1 truncate">{{ device.nickname || device.deviceKey }}</div>
        <div class="inline-flex items-center">
          <div
            class="w-2 h-2 rounded-full mr-1.5"
            :class="
              device.state === DeviceStateEnum.ONLINE
                ? 'bg-[var(--el-color-success)]'
                : 'bg-[var(--el-color-danger)]'
            "
          ></div>
          <el-text
            class="!text-xs font-bold"
            :type="device.state === DeviceStateEnum.ONLINE ? 'success' : 'danger'"
          >
            {{ device.state === DeviceStateEnum.ONLINE ? '在线' : '离线' }}
          </el-text>
        </div>
      </div>

      <div class="flex items-center text-[14px]">
        <div class="flex-1">
          <div class="mb-2.5 last:mb-0">
            <span class="text-[#717c8e] mr-2.5">产品</span>
            <span class="text-[#0070ff]">{{ getProductName(device.productCode) }}</span>
          </div>
          <div class="mb-2.5 last:mb-0">
            <span class="text-[#717c8e] mr-2.5">节点</span>
            <span class="text-[#0b1d30]">{{ device.nodeId || '-' }}</span>
          </div>
          <div class="mb-2.5 last:mb-0">
            <span class="text-[#717c8e] mr-2.5">序列号</span>
            <span class="text-[#0b1d30] truncate inline-block max-w-[130px] align-middle">
              {{ device.serialNumber || '-' }}
            </span>
          </div>
        </div>
        <div class="w-[100px] h-[80px] flex-shrink-0">
          <el-image :src="getProductPicUrl(device.productCode)" class="w-full h-full" />
        </div>
      </div>

      <el-divider class="!my-3" />

      <div class="flex items-center justify-center gap-4" @click.stop>
        <el-button
          size="small"
          type="primary"
          link
          @click="emit('edit', device.id)"
          :disabled="device.state === DeviceStateEnum.ONLINE"
          v-hasPermi="['iot:device:update']"
        >
          <Icon icon="ep:edit-pen" class="mr-1" /> 编辑
        </el-button>
        <el-button
          size="small"
          type="danger"
          link
          @click="emit('delete', device.id)"
          :disabled="device.state === DeviceStateEnum.ONLINE"
          v-hasPermi="['iot:device:delete']"
        >
          <Icon icon="ep:delete" class="mr-1" /> 删除
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { DeviceStateEnum, DeviceVO } from '@/api/iot/device/device'
import { ProductVO } from '@/api/iot/product/product'

const props = defineProps<{
  device: DeviceVO
  productList: ProductVO[]
}>()

const emit = defineEmits<{
  detail: [id: number]
  edit: [id: number]
  delete: [id: number]
}>()

const defaultPicUrl = '/src/assets/imgs/iot/device.png'
const defaultIconUrl = '/src/assets/svgs/iot/card-fill.svg'

const getProductName = (productCode: number) => {
  const product = props.productList.find((p) => p.productCode === productCode)
  return product?.name || String(productCode)
}

const getProductIcon = (productCode: number) => {
  const product = props.productList.find((p) => p.productCode === productCode)
  return product?.icon || defaultIconUrl
}

const getProductPicUrl = (productCode: number) => {
  const product = props.productList.find((p) => p.productCode === productCode)
  return product?.picUrl || defaultPicUrl
}
</script>

<style scoped>
.device-card {
  cursor: pointer;
  transition: all 0.3s;
}

.device-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}
</style>
