<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="产品名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入产品名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品标识" prop="productKey">
        <el-input
          v-model="queryParams.productKey"
          class="!w-240px"
          clearable
          placeholder="请输入产品标识"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
        <el-button
          v-hasPermi="['iot:product:create']"
          plain
          type="primary"
          @click="openForm('create')"
        >
          <Icon class="mr-5px" icon="ep:plus" />
          新增
        </el-button>
        <el-button
          v-hasPermi="['iot:product:export']"
          :loading="exportLoading"
          plain
          type="success"
          @click="handleExport"
        >
          <Icon class="mr-5px" icon="ep:download" />
          导出
        </el-button>
      </el-form-item>
      <!-- 视图切换按钮 -->
      <el-form-item class="float-right !mr-0 !mb-0">
        <el-button-group>
          <el-button :type="viewMode === 'card' ? 'primary' : 'default'" @click="viewMode = 'card'">
            <Icon icon="ep:grid" />
          </el-button>
          <el-button :type="viewMode === 'list' ? 'primary' : 'default'" @click="viewMode = 'list'">
            <Icon icon="ep:list" />
          </el-button>
        </el-button-group>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 产品分类Tab -->
  <ContentWrap>
    <el-tabs
      v-model="activeCategory"
      class="product-category-tabs"
      @tab-change="handleCategoryChange"
    >
      <el-tab-pane label="全部" name="">
        <template #label>
          <span class="tab-label">
            <Icon class="mr-1" icon="ep:menu" />
            全部
            <el-badge :value="allProductCount" :max="99" class="tab-badge" />
          </span>
        </template>
      </el-tab-pane>
      <el-tab-pane
        v-for="category in topLevelCategories"
        :key="category.id"
        :label="category.name"
        :name="String(category.id)"
      >
        <template #label>
          <span class="tab-label">
            <Icon class="mr-1" icon="ep:folder" />
            {{ category.name }}
            <el-badge :value="getCategoryProductCount(category.id)" :max="99" class="tab-badge" />
          </span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <!-- 子分类标签 -->
    <div v-if="activeCategory && currentCategoryChildren.length > 0" class="sub-category-tags">
      <span class="sub-label">子分类：</span>
      <el-check-tag
        v-for="child in currentCategoryChildren"
        :key="child.id"
        :checked="selectedSubCategory === String(child.id)"
        @change="handleSubCategoryChange(String(child.id))"
      >
        {{ child.name }} ({{ getCategoryProductCount(child.id) }})
      </el-check-tag>
    </div>
  </ContentWrap>

  <!-- 卡片视图 -->
  <ContentWrap>
    <el-row v-if="viewMode === 'card'" :gutter="16">
      <el-col v-for="item in list" :key="item.id" :lg="6" :md="12" :sm="12" :xs="24" class="mb-4">
        <el-card
          :body-style="{ padding: '0' }"
          class="h-full transition-colors cursor-pointer product-card"
          @click="openDetail(item.id)"
        >
          <div class="p-4">
            <div class="flex items-center mb-3">
              <div class="mr-2.5 flex items-center">
                <ProductIcon :icon="item.icon" :size="35" :font-size="16" />
              </div>
              <div class="text-[16px] font-600">{{ item.name }}</div>
            </div>

            <div class="flex items-center text-[14px]">
              <div class="flex-1">
                <div class="mb-2.5 last:mb-0">
                  <span class="text-[#717c8e] mr-2.5">产品分类</span>
                  <span class="text-[#0070ff]">{{ item.categoryName }}</span>
                </div>
                <div class="mb-2.5 last:mb-0">
                  <span class="text-[#717c8e] mr-2.5">产品编码</span>
                  <span class="text-[#0b1d30]">{{ item.productCode }}</span>
                </div>
                <div class="mb-2.5 last:mb-0">
                  <span class="text-[#717c8e] mr-2.5">产品类型</span>
                  <dict-tag :type="DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE" :value="item.deviceType" />
                </div>
                <div class="mb-2.5 last:mb-0">
                  <span class="text-[#717c8e] mr-2.5">产品标识</span>
                  <span
                    class="text-[#0b1d30] inline-block align-middle overflow-hidden text-ellipsis whitespace-nowrap max-w-[140px]"
                  >
                    {{ item.productKey }}
                  </span>
                </div>
              </div>
              <div class="w-[120px] h-[80px]">
                <el-image :src="item.picUrl || defaultPicUrl" class="w-full h-full" />
              </div>
            </div>

            <el-divider class="!my-3" />

            <div class="flex items-center justify-center gap-4" @click.stop>
              <el-button
                v-hasPermi="['iot:product:update']"
                size="small"
                type="primary"
                link
                @click="openForm('update', item.id)"
              >
                <Icon class="mr-1" icon="ep:edit-pen" />
                编辑
              </el-button>
              <el-button
                v-hasPermi="['iot:product:delete']"
                size="small"
                type="danger"
                link
                :disabled="item.status === 1"
                @click="handleDelete(item.id)"
              >
                <Icon class="mr-1" icon="ep:delete" />
                删除
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 列表视图 -->
    <el-table v-else v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column align="center" label="产品标识" prop="productKey" />
      <el-table-column align="center" label="产品名称" prop="name" />
      <el-table-column align="center" label="厂商名称" prop="companyName" />
      <el-table-column align="center" label="产品编码" prop="productCode" />
      <el-table-column align="center" label="品类" prop="categoryName" />
      <el-table-column align="center" label="设备类型" prop="deviceType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE" :value="scope.row.deviceType" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="协议类型" prop="protocolType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.IOT_PROTOCOL_TYPE" :value="scope.row.protocolType" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="协议编码" prop="protocolCode" />
      <el-table-column align="center" label="产品图标" prop="icon">
        <template #default="scope">
          <ProductIcon v-if="scope.row.icon" :icon="scope.row.icon" :size="40" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="产品图片" prop="picture">
        <template #default="scope">
          <el-image
            v-if="scope.row.picUrl"
            :preview-src-list="[scope.row.picture]"
            :src="scope.row.picUrl"
            class="w-40px h-40px"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="180px"
      />
      <el-table-column align="center" label="操作">
        <template #default="scope">
          <el-button
            v-hasPermi="['iot:product:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            查看
          </el-button>
          <el-button
            v-hasPermi="['iot:product:update']"
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['iot:product:delete']"
            :disabled="scope.row.status === 1"
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ProductForm ref="formRef" @success="getList" />
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { ProductApi, ProductVO } from '@/api/iot/product/product'
import { ProductCategoryApi, ProductCategoryVO } from '@/api/iot/product/category'
import ProductForm from './ProductForm.vue'
import { DICT_TYPE } from '@/utils/dict'
import download from '@/utils/download'
import defaultPicUrl from '@/assets/imgs/iot/device.png'

/** iot 产品列表 */
defineOptions({ name: 'IoTProduct' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter()
const route = useRoute()

const loading = ref(true) // 列表的加载中
const activeName = ref('info') // 当前激活的标签页
const activeCategory = ref('') // 当前激活的产品分类
const selectedSubCategory = ref('') // 选中的子分类
const categoryList = ref<ProductCategoryVO[]>([]) // 产品分类列表
const categoryCounts = ref<Record<number, number>>({}) // 各分类产品数量
const allProductCount = ref(0) // 所有产品总数
const list = ref<ProductVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 8,
  name: undefined,
  productKey: undefined,
  categoryId: undefined as number | undefined,
  categoryIds: undefined as number[] | undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出加载中
const viewMode = ref<'card' | 'list'>('card') // 视图模式状态

/** 顶级分类列表（parent_id = 0） */
const topLevelCategories = computed(() => {
  return categoryList.value.filter((item) => Number(item.parentId) === 0)
})

/** 当前选中分类的子分类 */
const currentCategoryChildren = computed(() => {
  if (!activeCategory.value) return []
  const parentId = Number(activeCategory.value)
  return categoryList.value.filter((item) => Number(item.parentId) === parentId)
})

/** 获取某分类及其所有子分类的ID列表 */
const getCategoryAndChildrenIds = (categoryId: number): number[] => {
  const ids = [categoryId]
  const children = categoryList.value.filter((item) => Number(item.parentId) === categoryId)
  children.forEach((child) => {
    ids.push(...getCategoryAndChildrenIds(Number(child.id)))
  })
  return ids
}

/** 获取分类下的产品数量（包含子分类） */
const getCategoryProductCount = (categoryId: number): number => {
  const categoryIds = getCategoryAndChildrenIds(categoryId)
  let count = 0
  categoryIds.forEach((id) => {
    count += categoryCounts.value[id] || 0
  })
  return count
}

/** 获取产品分类列表 */
const getCategoryList = async () => {
  try {
    const data = await ProductCategoryApi.getProductCategoryList({})
    categoryList.value = data || []
  } catch (e) {
    console.error('获取产品分类列表失败', e)
  }
}

/** 分类Tab切换 */
const handleCategoryChange = (tabName: string) => {
  selectedSubCategory.value = ''
  if (tabName) {
    const ids = getCategoryAndChildrenIds(Number(tabName))
    if (ids.length === 1) {
      queryParams.categoryId = Number(tabName)
      queryParams.categoryIds = undefined
    } else {
      queryParams.categoryId = undefined
      queryParams.categoryIds = ids
    }
  } else {
    queryParams.categoryId = undefined
    queryParams.categoryIds = undefined
  }
  queryParams.pageNo = 1
  getList()
}

/** 子分类切换 */
const handleSubCategoryChange = (subCategoryId: string) => {
  if (selectedSubCategory.value === subCategoryId) {
    selectedSubCategory.value = ''
    const ids = getCategoryAndChildrenIds(Number(activeCategory.value))
    if (ids.length === 1) {
      queryParams.categoryId = Number(activeCategory.value)
      queryParams.categoryIds = undefined
    } else {
      queryParams.categoryId = undefined
      queryParams.categoryIds = ids
    }
  } else {
    selectedSubCategory.value = subCategoryId
    queryParams.categoryId = Number(subCategoryId)
    queryParams.categoryIds = undefined
  }
  queryParams.pageNo = 1
  getList()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProductApi.getProductPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 获取分类统计 */
const getCategoryCounts = async () => {
  try {
    const data = await ProductApi.getCategoryProductCounts()
    categoryCounts.value = data || {}
    allProductCount.value = Object.values(categoryCounts.value).reduce(
      (sum, count) => sum + count,
      0
    )
  } catch (e) {
    console.error('获取分类统计失败', e)
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  activeCategory.value = ''
  selectedSubCategory.value = ''
  queryParams.categoryId = undefined
  queryParams.categoryIds = undefined
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 打开详情 */
const openDetail = (id: number) => {
  push({ name: 'IoTProductDetail', params: { id } })
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ProductApi.deleteProduct(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
    await getCategoryCounts()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await ProductApi.exportProduct(queryParams)
    download.excel(data, '物联网产品.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getCategoryList()
  getCategoryCounts()
  getList()
  // 处理 tab 参数
  const { tab } = route.query
  if (tab) {
    activeName.value = tab as string
  }
})
</script>

<style lang="scss" scoped>
.product-card {
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
}

.product-category-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap) {
    padding: 0 8px;
  }

  :deep(.el-tabs__item) {
    height: 44px;
    line-height: 44px;
    padding: 0 20px;

    &.is-active {
      font-weight: 600;
    }
  }

  .tab-label {
    display: flex;
    align-items: center;
    font-size: 14px;

    .tab-badge {
      margin-left: 8px;

      :deep(.el-badge__content) {
        height: 16px;
        line-height: 16px;
        padding: 0 5px;
        font-size: 11px;
      }
    }
  }
}

.sub-category-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-top: 12px;

  .sub-label {
    font-size: 14px;
    color: #606266;
    font-weight: 500;
  }

  :deep(.el-check-tag) {
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #e6f0ff;
    }

    &.is-checked {
      background: linear-gradient(135deg, #1e3f66 0%, #2a5688 100%);
      color: white;
    }
  }
}
</style>
