<template>
  <div class="device-info-container">
    <el-row :gutter="16">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:info-filled" />
              <span>设备状态</span>
            </div>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="设备状态">
              <dict-tag :type="DICT_TYPE.IOT_DEVICE_STATE" :value="device.state" />
            </el-descriptions-item>
            <el-descriptions-item label="最后上线时间">
              <span class="info-text">{{ formatDate(device.onlineTime) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="最后离线时间">
              <span class="info-text">{{ formatDate(device.offlineTime) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px" v-if="product">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:box" />
              <span>产品信息</span>
            </div>
          </template>
          <el-row :gutter="16">
            <el-col :span="16">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="产品名称">
                  <span class="info-text">{{ product.name || '-' }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="产品标识">
                  <span class="info-text font-mono">{{ product.productKey || '-' }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="厂商名称">
                  <span class="info-text">{{ product.companyName || '-' }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="产品编码">
                  <span class="info-text">{{ product.productCode || '-' }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="设备类型">
                  <dict-tag :type="DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE" :value="product.deviceType" />
                </el-descriptions-item>
                <el-descriptions-item label="协议类型">
                  <dict-tag :type="DICT_TYPE.IOT_PROTOCOL_TYPE" :value="product.protocolType" />
                </el-descriptions-item>
                <el-descriptions-item label="产品描述" :span="2">
                  <span class="info-text">{{ product.description || '-' }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </el-col>
            <el-col :span="8">
              <div class="product-images">
                <div class="image-item" v-if="product.icon">
                  <div class="image-label">产品图标</div>
                  <el-image
                    :src="product.icon"
                    :preview-src-list="[product.icon]"
                    fit="contain"
                    class="product-image"
                    preview-teleported
                  >
                    <template #placeholder>
                      <div class="image-placeholder">
                        <Icon icon="ep:loading" class="is-loading" />
                      </div>
                    </template>
                    <template #error>
                      <div class="image-error">
                        <Icon icon="ep:picture" />
                      </div>
                    </template>
                  </el-image>
                </div>
                <div class="image-item" v-if="product.picUrl">
                  <div class="image-label">产品图片</div>
                  <el-image
                    :src="product.picUrl"
                    :preview-src-list="[product.picUrl]"
                    fit="contain"
                    class="product-image product-pic"
                    preview-teleported
                  >
                    <template #placeholder>
                      <div class="image-placeholder">
                        <Icon icon="ep:loading" class="is-loading" />
                      </div>
                    </template>
                    <template #error>
                      <div class="image-error">
                        <Icon icon="ep:picture" />
                      </div>
                    </template>
                  </el-image>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:connection" />
              <span>网络信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="设备IP">
              <span class="info-text font-mono">{{ device.ip || '-' }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="MAC地址">
              <span class="info-text font-mono">{{ device.macAddress || '-' }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:location" />
              <span>位置信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="经纬度">
              <span class="info-text">
                <template v-if="device.latitude || device.longitude">
                  {{ device.latitude }}, {{ device.longitude }}
                </template>
                <template v-else>-</template>
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="详细地址">
              <span class="info-text">{{ device.address || '-' }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:folder-opened" />
              <span>分组与标签</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="备注名称">
              <span class="info-text">{{ device.nickname || '-' }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="设备分组">
              <span class="info-text">{{ deviceGroupIdName || '-' }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="设备标签">
              <div class="tags-container" v-if="deviceTagsList.length > 0">
                <el-tag
                  v-for="tag in deviceTagsList"
                  :key="tag"
                  size="default"
                  class="mr-2"
                  effect="plain"
                >
                  {{ tag }}
                </el-tag>
              </div>
              <span v-else class="info-text">-</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:clock" />
              <span>时间信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="创建时间">
              <span class="info-text">{{ formatDate(device.createTime) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              <span class="info-text">{{ formatDate(device.updateTime) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { DeviceVO } from '@/api/iot/device/device'
import { ProductVO } from '@/api/iot/product/product'
import { DeviceGroupApi, DeviceGroupVO } from '@/api/iot/device/group'

const props = defineProps<{ device: DeviceVO; product?: ProductVO }>()

const deviceGroups = ref<DeviceGroupVO[]>([])
const deviceGroupIdName = computed(() => {
  if (!props.device.deviceGroupId) return ''
  return deviceGroups.value.find((g) => g.id === props.device.deviceGroupId)?.name || ''
})

const deviceTagsList = computed(() => {
  if (!props.device.deviceTags) return []
  return props.device.deviceTags
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag)
})

onMounted(async () => {
  deviceGroups.value = await DeviceGroupApi.getSimpleDeviceGroupList()
})
</script>

<style scoped>
.device-info-container {
  padding: 0;
}

.info-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.info-text {
  color: #606266;
  font-size: 14px;
}

.font-mono {
  font-family: 'Courier New', Courier, monospace;
  font-weight: 600;
}

.tags-container {
  padding: 4px 0;
}

.product-images {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  height: 100%;
}

.image-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.image-label {
  font-size: 13px;
  font-weight: 500;
  color: #606266;
}

.product-image {
  width: 120px;
  height: 80px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  cursor: pointer;
}

.product-image:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.product-pic {
  width: 160px;
  height: 100px;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #909399;
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #c0c4cc;
  font-size: 24px;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  color: #909399;
  width: 100px;
}

:deep(.el-descriptions__content) {
  color: #606266;
}
</style>
