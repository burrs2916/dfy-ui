<template>
  <div class="device-page">
    <!-- 产品分类Tab（仅产品分类分组模式显示） -->
    <ContentWrap v-if="groupMode === 'product'">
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
              <el-badge :value="allDeviceCount" :max="99" class="tab-badge" />
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane
          v-for="category in topLevelCategoriesWithDevices"
          :key="category.id"
          :label="category.name"
          :name="String(category.id)"
        >
          <template #label>
            <span class="tab-label">
              <Icon class="mr-1" icon="ep:folder" />
              {{ category.name }}
              <el-badge :value="getCategoryDeviceCount(category.id)" :max="99" class="tab-badge" />
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <!-- 子分类标签 -->
      <div
        v-if="activeCategory && currentCategoryChildrenWithDevices.length > 0"
        class="sub-category-tags"
      >
        <span class="sub-label">子分类：</span>
        <el-check-tag
          v-for="child in currentCategoryChildrenWithDevices"
          :key="child.id"
          :checked="selectedSubCategory === String(child.id)"
          @change="handleSubCategoryChange(String(child.id))"
        >
          {{ child.name }} ({{ getCategoryDeviceCount(child.id) }})
        </el-check-tag>
      </div>
    </ContentWrap>

    <ContentWrap>
      <div class="search-bar">
        <div class="search-left">
          <el-input
            v-model="queryParams.nickname"
            placeholder="搜索备注名称"
            clearable
            @keyup.enter="handleQuery"
            class="search-input"
          >
            <template #prefix>
              <Icon icon="ep:search" />
            </template>
          </el-input>
          <el-select
            v-model="queryParams.state"
            placeholder="设备状态"
            clearable
            class="search-select"
          >
            <el-option
              v-for="dict in getIntDictOptions(DICT_TYPE.IOT_DEVICE_STATE)"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
          <el-select
            v-model="queryParams.deviceGroupId"
            placeholder="设备分组"
            clearable
            class="search-select"
          >
            <el-option
              v-for="group in deviceGroups"
              :key="group.id"
              :label="group.name"
              :value="group.id"
            />
          </el-select>
          <el-input
            v-model="queryParams.nodeId"
            placeholder="边缘节点"
            clearable
            @keyup.enter="handleQuery"
            class="search-input-small"
          />
          <el-button type="primary" @click="handleQuery">搜索</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </div>
        <div class="search-right">
          <el-radio-group v-model="groupMode" @change="handleGroupModeChange" class="mr-3">
            <el-radio-button value="product">产品分类</el-radio-button>
            <el-radio-button value="physical">物理从属</el-radio-button>
          </el-radio-group>
          <el-button-group class="mr-3">
            <el-button
              :type="viewMode === 'card' ? 'primary' : 'default'"
              @click="viewMode = 'card'"
            >
              <Icon icon="ep:grid" />
            </el-button>
            <el-button
              :type="viewMode === 'list' ? 'primary' : 'default'"
              @click="viewMode = 'list'"
            >
              <Icon icon="ep:list" />
            </el-button>
          </el-button-group>
          <template v-if="viewMode === 'list'">
            <el-button
              type="primary"
              plain
              @click="goToGroup"
              v-hasPermi="['iot:device-group:query']"
            >
              <Icon icon="ep:folder" class="mr-5px" /> 前往分组管理
            </el-button>
            <el-button
              type="danger"
              plain
              @click="handleDeleteList"
              :disabled="selectedIds.length === 0"
              v-hasPermi="['iot:device:delete']"
            >
              <Icon icon="ep:delete" class="mr-5px" /> 批量删除
            </el-button>
          </template>
          <el-button
            type="success"
            plain
            @click="handleExport"
            :loading="exportLoading"
            v-hasPermi="['iot:device:export']"
          >
            <Icon icon="ep:download" class="mr-5px" /> 导出
          </el-button>
        </div>
      </div>

      <div v-if="viewMode === 'list' && selectedIds.length > 0" class="batch-actions">
        <span class="selected-info">已选择 {{ selectedIds.length }} 项</span>
      </div>

      <template v-if="groupMode === 'product'">
        <template v-if="viewMode === 'card'">
          <el-row :gutter="16">
            <el-col
              v-for="item in list"
              :key="item.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
              class="mb-4"
            >
              <DeviceCard
                :device="item"
                :product-list="productList"
                @detail="openDetail"
                @edit="(id) => openForm('update', id)"
                @delete="handleDelete"
              />
            </el-col>
          </el-row>
          <el-empty v-if="!loading && list.length === 0" description="暂无设备数据" />
        </template>

      <el-table
        v-else
        v-loading="loading"
        :data="list"
        :stripe="true"
        :show-overflow-tooltip="true"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="设备标识" align="center" prop="deviceKey" width="180">
          <template #default="scope">
            <el-link type="primary" @click="openDetail(scope.row.id)">{{
              scope.row.deviceKey
            }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="备注名称" align="center" prop="nickname" width="120" />
        <el-table-column label="产品名称" align="center" prop="productCode" width="120">
          <template #default="scope">
            {{ getProductName(scope.row.productCode) }}
          </template>
        </el-table-column>
        <el-table-column label="边缘节点" align="center" prop="nodeId" width="120" />
        <el-table-column label="协议实例" align="center" prop="protocolInstanceCode" width="120" />
        <el-table-column label="所属分组" align="center" prop="deviceGroupId" width="100">
          <template #default="scope">
            {{ deviceGroups.find((g) => g.id === scope.row.deviceGroupId)?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="设备状态" align="center" prop="state" width="120">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.status === 'fault' && scope.row.faultReason"
              :content="scope.row.faultReason"
              placement="top"
            >
              <el-tag type="warning">故障</el-tag>
            </el-tooltip>
            <el-tag v-else-if="scope.row.status === 'fault'" type="warning">故障</el-tag>
            <dict-tag v-else :type="DICT_TYPE.IOT_DEVICE_STATE" :value="scope.row.state" />
          </template>
        </el-table-column>
        <el-table-column label="设备IP" align="center" prop="ip" width="120" />
        <el-table-column
          label="最后上线时间"
          align="center"
          prop="onlineTime"
          :formatter="dateFormatter"
          width="180px"
        />
        <el-table-column label="操作" align="center" width="160" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="openDetail(scope.row.id)">查看</el-button>
            <el-button
              link
              type="primary"
              @click="openForm('update', scope.row.id)"
              :disabled="scope.row.state === DeviceStateEnum.ONLINE"
              v-hasPermi="['iot:device:update']"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
              :disabled="scope.row.state === DeviceStateEnum.ONLINE"
              v-hasPermi="['iot:device:delete']"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

        <Pagination
          v-if="total > 0"
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </template>

      <template v-else>
        <!-- 物理从属分组：集控器 → 分控器 → 传感器（可折叠） -->
        <el-collapse v-model="activeMcs" class="physical-collapse">
          <el-collapse-item
            v-for="root in physicalRoots"
            :key="root.device.deviceId"
            :name="root.device.deviceId"
          >
            <template #title>
              <div class="flex items-center gap-2">
                <span
                  class="w-2 h-2 rounded-full"
                  :class="
                    root.device.state === 1
                      ? 'bg-[var(--el-color-success)]'
                      : 'bg-[var(--el-color-danger)]'
                  "
                ></span>
                <span class="font-600">{{ root.device.nickname || root.device.deviceKey }}</span>
                <el-tag size="small" type="info">{{ categoryLabel(root.device.deviceCategory) }}</el-tag>
                <span class="text-[#717c8e] text-xs ml-1"
                  >分控器
                  {{ root.children.filter((c) => c.device.deviceCategory !== 'sensor').length }} ·
                  传感器 {{ countSensors(root) }}</span
                >
              </div>
            </template>
            <el-collapse v-model="activeScs" class="physical-collapse-sub">
              <el-collapse-item
                v-for="child in root.children"
                :key="child.device.deviceId"
                :name="child.device.deviceId"
              >
                <template #title>
                  <div class="flex items-center gap-2">
                    <span
                      class="w-2 h-2 rounded-full"
                      :class="
                        child.device.state === 1
                          ? 'bg-[var(--el-color-success)]'
                          : 'bg-[var(--el-color-danger)]'
                      "
                    ></span>
                    <span class="font-600">{{ child.device.nickname || child.device.deviceKey }}</span>
                    <el-tag size="small" type="info">{{ categoryLabel(child.device.deviceCategory) }}</el-tag>
                    <span class="text-[#717c8e] text-xs ml-1">{{
                      child.children.length ? '传感器 ' + child.children.length : ''
                    }}</span>
                  </div>
                </template>
                <el-row :gutter="16">
                  <el-col
                    v-for="leaf in (child.children.length ? child.children : [child])"
                    :key="leaf.device.deviceId"
                    :xs="24"
                    :sm="12"
                    :md="8"
                    :lg="6"
                    class="mb-4"
                  >
                    <DeviceCard
                      :device="leaf.device"
                      :product-list="productList"
                      @detail="openDetail"
                      @edit="(id) => openForm('update', id)"
                      @delete="handleDelete"
                    />
                  </el-col>
                </el-row>
              </el-collapse-item>
            </el-collapse>
          </el-collapse-item>
        </el-collapse>
        <el-empty v-if="!loading && physicalRoots.length === 0" description="暂无设备数据" />
      </template>
    </ContentWrap>

    <DeviceForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { DeviceApi, DeviceVO, DeviceStateEnum } from '@/api/iot/device/device'
import { ProductApi, ProductVO } from '@/api/iot/product/product'
import { ProductCategoryApi, ProductCategoryVO } from '@/api/iot/product/category'
import DeviceForm from './DeviceForm.vue'
import DeviceCard from './DeviceCard.vue'
import { DeviceGroupApi, DeviceGroupVO } from '@/api/iot/device/group'
import download from '@/utils/download'
import { useWebSocket } from '@vueuse/core'
import { getRefreshToken } from '@/utils/auth'

defineOptions({ name: 'IoTDevice' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<DeviceVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 12,
  deviceKey: undefined,
  nickname: undefined,
  productCode: undefined as number | undefined,
  productCodes: undefined as number[] | undefined,
  nodeId: undefined,
  protocolInstanceCode: undefined,
  state: undefined,
  deviceGroupId: undefined,
  deviceTags: undefined
})
const exportLoading = ref(false)
const deviceGroups = ref<DeviceGroupVO[]>([])
const selectedIds = ref<number[]>([])
const viewMode = ref<'card' | 'list'>('card')
const groupMode = ref<'product' | 'physical'>('product')
/** 物理从属分组模式下的全量设备（受搜索条件过滤，不分页） */
const treeSource = ref<DeviceVO[]>([])
const activeMcs = ref<string[]>([])
const activeScs = ref<string[]>([])
const productList = ref<ProductVO[]>([])
const categoryList = ref<ProductCategoryVO[]>([])
const productDeviceCounts = ref<Record<number, number>>({})
const activeCategory = ref('')
const selectedSubCategory = ref('')
const allDeviceCount = ref(0)

/** 物理从属树节点 */
interface PhysNode {
  device: DeviceVO
  children: PhysNode[]
}

const categoryLabel = (cat?: string): string => {
  if (cat === 'main_controller') return '集控器'
  if (cat === 'sub_controller') return '分控器'
  if (cat === 'sensor') return '传感器'
  return cat || '设备'
}

const countSensors = (node: PhysNode): number => {
  let n = 0
  node.children.forEach((c) => {
    if (c.device.deviceCategory === 'sensor') n += 1
    else n += countSensors(c)
  })
  return n
}

/** 基于已有设备列表的 parentDeviceId 串联物理从属树（集控器→分控器→传感器） */
const physicalRoots = computed<PhysNode[]>(() => {
  const devices = treeSource.value
  const map = new Map<string, PhysNode>()
  devices.forEach((d) => {
    if (d.deviceId) map.set(d.deviceId, { device: d, children: [] })
  })
  const roots: PhysNode[] = []
  map.forEach((node) => {
    const pid = node.device.parentDeviceId
    if (pid && pid !== node.device.deviceId && map.has(pid)) {
      map.get(pid)!.children.push(node)
    } else {
      roots.push(node)
    }
  })
  const order = (cat?: string) =>
    cat === 'main_controller' ? 0 : cat === 'sub_controller' ? 1 : cat === 'sensor' ? 2 : 3
  const sortRec = (ns: PhysNode[]) => {
    ns.sort(
      (a, b) =>
        order(a.device.deviceCategory) - order(b.device.deviceCategory) ||
        (a.device.deviceId || '').localeCompare(b.device.deviceId || '')
    )
    ns.forEach((n) => sortRec(n.children))
  }
  sortRec(roots)
  return roots
})

/** 顶级分类列表（parent_id = 0） */
const topLevelCategories = computed(() => {
  return categoryList.value.filter((item) => Number(item.parentId) === 0)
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

/** 获取分类下的产品编码列表 */
const getCategoryProductCodes = (categoryId: number): number[] => {
  const categoryIds = getCategoryAndChildrenIds(categoryId)
  console.log(`分类 ${categoryId} 及子分类IDs:`, categoryIds)
  const products = productList.value.filter((p) => categoryIds.includes(Number(p.categoryId)))
  console.log(`分类 ${categoryId} 下的产品:`, products)
  return products.map((p) => p.productCode)
}

/** 获取分类下的设备数量（包含子分类） */
const getCategoryDeviceCount = (categoryId: number): number => {
  const productCodes = getCategoryProductCodes(categoryId)
  let count = 0
  productCodes.forEach((code) => {
    count += productDeviceCounts.value[Number(code)] || 0
  })
  console.log(`分类 ${categoryId} 的产品编码:`, productCodes, '设备数量:', count)
  return count
}

/** 只展示有设备的顶级分类 */
const topLevelCategoriesWithDevices = computed(() => {
  const result = topLevelCategories.value.filter((category) => {
    const count = getCategoryDeviceCount(Number(category.id))
    console.log(`顶级分类 ${category.name}(${category.id}) 设备数量:`, count)
    return count > 0
  })
  console.log('有设备的顶级分类:', result)
  return result
})

/** 当前选中分类的子分类 */
const currentCategoryChildren = computed(() => {
  if (!activeCategory.value) return []
  const parentId = Number(activeCategory.value)
  return categoryList.value.filter((item) => Number(item.parentId) === parentId)
})

/** 只展示有设备的子分类 */
const currentCategoryChildrenWithDevices = computed(() => {
  return currentCategoryChildren.value.filter((child) => {
    return getCategoryDeviceCount(Number(child.id)) > 0
  })
})

/** 分类Tab切换 */
const handleCategoryChange = (tabName: string) => {
  selectedSubCategory.value = ''
  if (tabName) {
    const productCodes = getCategoryProductCodes(Number(tabName))
    if (productCodes.length === 1) {
      queryParams.productCode = productCodes[0]
      queryParams.productCodes = undefined
    } else {
      queryParams.productCode = undefined
      queryParams.productCodes = productCodes
    }
  } else {
    queryParams.productCode = undefined
    queryParams.productCodes = undefined
  }
  queryParams.pageNo = 1
  getList()
}

/** 子分类切换 */
const handleSubCategoryChange = (subCategoryId: string) => {
  if (selectedSubCategory.value === subCategoryId) {
    selectedSubCategory.value = ''
    const productCodes = getCategoryProductCodes(Number(activeCategory.value))
    if (productCodes.length === 1) {
      queryParams.productCode = productCodes[0]
      queryParams.productCodes = undefined
    } else {
      queryParams.productCode = undefined
      queryParams.productCodes = productCodes
    }
  } else {
    selectedSubCategory.value = subCategoryId
    const productCodes = getCategoryProductCodes(Number(subCategoryId))
    if (productCodes.length === 1) {
      queryParams.productCode = productCodes[0]
      queryParams.productCodes = undefined
    } else {
      queryParams.productCode = undefined
      queryParams.productCodes = productCodes
    }
  }
  queryParams.pageNo = 1
  getList()
}

const getProductName = (productCode: number) => {
  const product = productList.value.find((p) => p.productCode === productCode)
  return product?.name || String(productCode)
}

const getList = async () => {
  loading.value = true
  try {
    if (groupMode.value === 'physical') {
      // 物理从属模式：拉取受搜索条件过滤的全量设备，前端按 parentDeviceId 分组
      const params = { ...queryParams, pageNo: 1, pageSize: 10000 }
      const data = await DeviceApi.getDevicePage(params)
      treeSource.value = data.list
      // 默认展开全部分组
      activeMcs.value = physicalRoots.value.map((r) => r.device.deviceId)
      activeScs.value = []
      physicalRoots.value.forEach((r) =>
        r.children.forEach((c) => activeScs.value.push(c.device.deviceId))
      )
    } else {
      const data = await DeviceApi.getDevicePage(queryParams)
      list.value = data.list
      total.value = data.total
    }
  } finally {
    loading.value = false
  }
}

/** 切换分组方式（产品分类 / 物理从属） */
const handleGroupModeChange = () => {
  // 物理从属模式不按产品分类过滤，清空之
  queryParams.productCode = undefined
  queryParams.productCodes = undefined
  activeCategory.value = ''
  selectedSubCategory.value = ''
  queryParams.pageNo = 1
  getList()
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

/** 获取产品设备数量统计 */
const getProductDeviceCounts = async () => {
  try {
    const data = await DeviceApi.getProductDeviceCounts()
    productDeviceCounts.value = data || {}
    allDeviceCount.value = Object.values(productDeviceCounts.value).reduce(
      (sum, count) => sum + count,
      0
    )
  } catch (e) {
    console.error('获取产品设备数量失败', e)
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.nickname = undefined
  queryParams.nodeId = undefined
  queryParams.state = undefined
  queryParams.deviceGroupId = undefined
  queryParams.productCode = undefined
  queryParams.productCodes = undefined
  activeCategory.value = ''
  selectedSubCategory.value = ''
  selectedIds.value = []
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'IoTDeviceDetail', params: { id } })
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DeviceApi.deleteDevice(id)
    message.success(t('common.delSuccess'))
    await getList()
    await getProductDeviceCounts() // 刷新分类设备数量统计
  } catch {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await DeviceApi.exportDeviceExcel(queryParams)
    download.excel(data, '物联网设备.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleSelectionChange = (selection: DeviceVO[]) => {
  selectedIds.value = selection.map((item) => item.id)
}

/** WebSocket 实时监听设备状态变更 */
const wsUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_BASE_URL || 'http://localhost:8084'
  return baseUrl.replace('http', 'ws') + '/infra/ws?token=' + getRefreshToken()
})

useWebSocket(wsUrl, {
  immediate: true,
  autoReconnect: true,
  onMessage: (event) => {
    try {
      const message = JSON.parse(event.data)
      if (message.type === 'device-status-change' && message.content) {
        const data =
          typeof message.content === 'string' ? JSON.parse(message.content) : message.content
        // 增量更新：在当前列表中找到对应设备，更新其状态
        const index = list.value.findIndex((item) => item.deviceKey === data.deviceKey)
        if (index !== -1) {
          list.value[index].state = data.state
          if (data.onlineTime) list.value[index].onlineTime = data.onlineTime
          if (data.offlineTime) list.value[index].offlineTime = data.offlineTime
          if (data.status) list.value[index].status = data.status
          if (data.faultReason !== undefined) list.value[index].faultReason = data.faultReason
        }
        // 物理从属模式下同步更新全量树数据源
        const treeIndex = treeSource.value.findIndex((item) => item.deviceKey === data.deviceKey)
        if (treeIndex !== -1) {
          treeSource.value[treeIndex].state = data.state
          if (data.status) treeSource.value[treeIndex].status = data.status
          if (data.faultReason !== undefined) treeSource.value[treeIndex].faultReason = data.faultReason
        }
        // 刷新分类计数
        getProductDeviceCounts()
      }
    } catch (error) {
      // 忽略非设备状态消息
    }
  }
})

const handleDeleteList = async () => {
  try {
    await message.delConfirm()
    await DeviceApi.deleteDeviceList(selectedIds.value)
    message.success(t('common.delSuccess'))
    await getList()
    await getProductDeviceCounts() // 刷新分类设备数量统计
  } catch {}
}

const goToGroup = () => {
  push('/iot/device/group')
}

onMounted(async () => {
  await getCategoryList()
  console.log('产品分类列表:', categoryList.value)
  productList.value = await ProductApi.getSimpleProductList()
  console.log('产品列表:', productList.value)
  console.log('产品列表第一个产品的categoryId:', productList.value[0]?.categoryId)
  await getProductDeviceCounts()
  console.log('产品设备数量:', productDeviceCounts.value)
  console.log('总设备数量:', allDeviceCount.value)
  deviceGroups.value = await DeviceGroupApi.getSimpleDeviceGroupList()
  getList()
})
</script>

<style scoped>
.device-page {
  padding: 0;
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

.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.search-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-input {
  width: 200px;
}

.search-input-small {
  width: 140px;
}

.search-select {
  width: 140px;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f4f9ff;
  border-radius: 4px;
  margin-bottom: 16px;
}

.selected-info {
  color: #409eff;
  font-size: 14px;
}

.device-card {
  cursor: pointer;
  transition: all 0.3s;
}

.device-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.physical-collapse {
  border: none;
}

.physical-collapse-sub {
  border: none;
  margin: 4px 0 8px 8px;
  border-left: 2px solid #ebeef5;
  padding-left: 12px;
}

@media (max-width: 768px) {
  .search-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-left,
  .search-right {
    flex-wrap: wrap;
  }

  .search-input,
  .search-input-small,
  .search-select {
    width: 100%;
  }
}
</style>
