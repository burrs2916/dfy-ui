<template>
  <div class="product-info-container">
    <el-row :gutter="16">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:info-filled" />
              <span>基本信息</span>
            </div>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="产品名称">
              <span class="info-text">{{ product.name }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="厂商名称">
              <span class="info-text">{{ product.companyName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="产品编码">
              <span class="info-text">{{ product.productCode }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="所属分类">
              <span class="info-text">{{ product.categoryName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="设备类型">
              <dict-tag :type="DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE" :value="product.deviceType" />
            </el-descriptions-item>
            <el-descriptions-item label="产品状态">
              <dict-tag :type="DICT_TYPE.IOT_PRODUCT_STATUS" :value="product.status" />
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px" v-if="product.icon || product.picUrl">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:picture" />
              <span>产品图片</span>
            </div>
          </template>
          <div class="image-container">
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
                    <span>加载失败</span>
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
                    <span>加载失败</span>
                  </div>
                </template>
              </el-image>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:connection" />
              <span>连接信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="ProductKey">
              <div class="flex items-center justify-between">
                <span class="info-text font-mono">{{ product.productKey }}</span>
                <el-button
                  size="small"
                  text
                  type="primary"
                  @click="copyToClipboard(product.productKey)"
                >
                  <Icon icon="ep:document-copy" class="mr-1" />
                  复制
                </el-button>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="协议类型">
              <dict-tag :type="DICT_TYPE.IOT_PROTOCOL_TYPE" :value="product.protocolType" />
            </el-descriptions-item>
            <el-descriptions-item label="协议实例编码">
              <span class="info-text">{{ product.instanceCode || '-' }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:cpu" />
              <span>设备统计</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="设备总数">
              <div class="flex items-center justify-between">
                <span class="info-text text-lg font-bold text-primary">{{
                  product.deviceCount ?? 0
                }}</span>
                <el-button
                  size="small"
                  text
                  type="primary"
                  @click="goToDeviceList(product.productCode)"
                >
                  <Icon icon="ep:arrow-right" class="mr-1" />
                  前往管理
                </el-button>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="在线设备">
              <span class="info-text text-lg font-bold" style="color: #67c23a">{{
                product.onlineCount ?? 0
              }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="离线设备">
              <span class="info-text text-lg font-bold" style="color: #f56c6c">{{
                product.offlineCount ?? 0
              }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px" v-if="product.productTags">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:price-tag" />
              <span>产品标签</span>
            </div>
          </template>
          <div class="tags-container">
            <el-tag
              v-for="tag in productTagsList"
              :key="tag"
              size="large"
              class="mr-2 mb-2"
              effect="plain"
            >
              {{ tag }}
            </el-tag>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:document" />
              <span>产品描述</span>
            </div>
          </template>
          <div class="description-container">
            <p class="description-text">{{ product.description || '暂无描述' }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="24">
        <el-card class="info-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <Icon class="mr-2" icon="ep:clock" />
              <span>时间信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="创建时间">
              <span class="info-text">{{ formatDate(product.createTime) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              <span class="info-text">{{ formatDate(product.updateTime) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { ProductVO } from '@/api/iot/product/product'
import { formatDate } from '@/utils/formatTime'

const { product } = defineProps<{ product: ProductVO }>()
const { push } = useRouter()
const message = useMessage()

const productTagsList = computed(() => {
  if (!product.productTags) return []
  return product.productTags
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag)
})

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    message.success('复制成功')
  } catch (error) {
    message.error('复制失败')
  }
}

const goToDeviceList = (productCode: number) => {
  push({ name: 'IoTDevice', query: { productCode } })
}
</script>

<style scoped>
.product-info-container {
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

.text-primary {
  color: #409eff;
}

.tags-container {
  padding: 8px 0;
}

.description-container {
  padding: 12px;
  background-color: #fafafa;
  border-radius: 4px;
  min-height: 60px;
}

.description-text {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  color: #909399;
  width: 120px;
}

:deep(.el-descriptions__content) {
  color: #606266;
}

.image-container {
  display: flex;
  gap: 32px;
  padding: 16px 0;
  flex-wrap: wrap;
}

.image-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.image-label {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.product-image {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  background-color: #fafafa;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;
}

.product-image:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.product-pic {
  width: 160px;
  height: 160px;
}

.image-placeholder,
.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #909399;
  font-size: 14px;
  gap: 8px;
}

.image-placeholder .is-loading {
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
