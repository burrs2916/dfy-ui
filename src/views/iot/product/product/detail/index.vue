<template>
  <ProductDetailsHeader :loading="loading" :product="product" @refresh="() => getProductData(id)" />
  <el-col>
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="产品信息" name="info">
        <ProductDetailsInfo v-if="activeTab === 'info'" :product="product" />
      </el-tab-pane>
      <el-tab-pane v-if="showTopicTab" label="Topic 类列表" name="topic">
        <ProductTopic v-if="activeTab === 'topic'" :product="product" />
      </el-tab-pane>
      <el-tab-pane v-if="showTopicTab" label="消息解析" name="message" />
      <el-tab-pane v-if="showTopicTab" label="服务端订阅" name="subscription" />
    </el-tabs>
  </el-col>
</template>
<script lang="ts" setup>
import { ProductApi, ProductVO } from '@/api/iot/product/product'
import ProductDetailsHeader from './ProductDetailsHeader.vue'
import ProductDetailsInfo from './ProductDetailsInfo.vue'
import ProductTopic from './ProductTopic.vue'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useRouter } from 'vue-router'
import { IOT_PROVIDE_KEY } from '@/views/iot/utils/constants'

defineOptions({ name: 'IoTProductDetail' })

const { delView } = useTagsViewStore()
const { currentRoute } = useRouter()

const route = useRoute()
const message = useMessage()
const id = route.params.id
const loading = ref(true)
const product = ref<ProductVO>({} as ProductVO)
const activeTab = ref('info')

provide(IOT_PROVIDE_KEY.PRODUCT, product)

const showTopicTab = computed(() => {
  return product.value.protocolType === 3
})

const getProductData = async (id: number) => {
  loading.value = true
  try {
    product.value = await ProductApi.getProduct(id)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!id) {
    message.warning('参数错误，产品不能为空！')
    delView(unref(currentRoute))
    return
  }
  await getProductData(id)
  const { tab } = route.query
  if (tab) {
    activeTab.value = tab as string
  }
})
</script>
