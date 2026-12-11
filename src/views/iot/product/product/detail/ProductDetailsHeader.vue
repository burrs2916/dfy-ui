<template>
  <ContentWrap>
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <el-button class="mr-3" link type="primary" @click="handleBack">
          <Icon class="mr-1" icon="ep:arrow-left" />
          返回
        </el-button>
      </div>
      <div class="flex items-center gap-2">
        <el-button
          @click="openForm('update', product.id)"
          v-hasPermi="['iot:product:update']"
          v-if="product.status === 0"
        >
          <Icon class="mr-1" icon="ep:edit" />
          编辑
        </el-button>
        <el-button
          type="primary"
          @click="confirmPublish(product.id)"
          v-hasPermi="['iot:product:update']"
          v-if="product.status === 0"
        >
          <Icon class="mr-1" icon="ep:upload" />
          发布
        </el-button>
        <el-button
          type="danger"
          @click="confirmUnpublish(product.id)"
          v-hasPermi="['iot:product:update']"
          v-if="product.status === 1"
        >
          <Icon class="mr-1" icon="ep:download" />
          撤销发布
        </el-button>
      </div>
    </div>
  </ContentWrap>
  <ProductForm ref="formRef" @success="emit('refresh')" />
</template>

<script setup lang="ts">
import ProductForm from '@/views/iot/product/product/ProductForm.vue'
import { ProductApi, ProductVO } from '@/api/iot/product/product'

const message = useMessage()
const { push } = useRouter()
const { product } = defineProps<{ product: ProductVO }>()
const emit = defineEmits(['refresh'])
const formRef = ref()

const handleBack = () => {
  push({ name: 'IoTProduct' })
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const confirmPublish = async (id: number) => {
  try {
    await ProductApi.updateProductStatus(id, 1)
    message.success('发布成功')
    emit('refresh')
  } catch (error) {
    message.error('发布失败')
  }
}

const confirmUnpublish = async (id: number) => {
  try {
    await ProductApi.updateProductStatus(id, 0)
    message.success('撤销发布成功')
    emit('refresh')
  } catch (error) {
    message.error('撤销发布失败')
  }
}
</script>
