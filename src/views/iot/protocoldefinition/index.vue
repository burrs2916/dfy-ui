<template>
  <!-- 搜索工作 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
    >
      <el-form-item label="协议名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入协议名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="协议分类" prop="categoryCode">
        <el-select
          v-model="queryParams.categoryCode"
          placeholder="请选择协议分类"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="category in protocolCategories"
            :key="category.code"
            :label="category.name"
            :value="category.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="传输类型" prop="transportType">
        <el-select
          v-model="queryParams.transportType"
          placeholder="请选择传输类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.IOT_TRANSPORT_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['iot:protocol-definition:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['iot:protocol-definition:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="协议名称" align="center" prop="name" />
      <el-table-column label="协议分类" align="center">
        <template #default="scope">
          {{ getCategoryName(scope.row.categoryCode) }}
        </template>
      </el-table-column>
      <el-table-column label="是否启用" align="center" prop="enabled">
        <template #default="scope">
          <el-switch
            v-model="scope.row.enabled"
            :active-value="true"
            :inactive-value="false"
            @change="handleEnabledChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="是否可见" align="center" prop="visible">
        <template #default="scope">
          <el-switch
            v-model="scope.row.visible"
            :active-value="true"
            :inactive-value="false"
            @change="handleVisibleChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="允许配置参数" align="center" prop="configurable">
        <template #default="scope">
          <el-switch
            v-model="scope.row.configurable"
            :active-value="true"
            :inactive-value="false"
            @change="handleConfigurableChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="默认监听端口" align="center" prop="defaultPort" />
      <el-table-column label="传输类型" align="center" prop="transportType" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ formatDate(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="180px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['iot:protocol-definition:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="success"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['iot:protocol-definition:query']"
          >
            详情
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['iot:protocol-definition:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ProtocolDefinitionForm ref="formRef" @success="getList" />
  
  <!-- 详情弹窗 -->
  <ProtocolDefinitionDetail ref="detailRef" />
</template>

<script setup lang="ts">
  import { ProtocolDefinitionApi, ProtocolDefinitionVO } from '@/api/iot/protocoldefinition'
import { formatDate } from '@/utils/formatTime'
import download from '@/utils/download'
import { ProtocolCategoryApi, ProtocolCategoryVO } from '@/api/iot/protocolcategory'
import ProtocolDefinitionForm from './ProtocolDefinitionForm.vue'
import ProtocolDefinitionDetail from './ProtocolDefinitionDetail.vue'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'

// 根据分类code获取分类名称
const getCategoryName = (categoryCode: string | undefined) => {
  if (!categoryCode) return ''
  const category = protocolCategories.value?.find(item => item?.code === categoryCode)
  return category ? category.name : categoryCode
}

defineOptions({ name: 'ProtocolDefinition' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ProtocolDefinitionVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const protocolCategories = ref<ProtocolCategoryVO[]>([]) // 协议分类列表

// 获取协议分类列表
const loadProtocolCategories = async () => {
  try {
    const res = await ProtocolCategoryApi.getProtocolCategoryPage({ pageSize: 100 })
    protocolCategories.value = res.list || []
  } catch (err) {
    message.error((err as Error).message || '获取协议分类列表失败')
    protocolCategories.value = []
  }
}

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  categoryCode: undefined,
  transportType: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const formRef = ref() // 表单 Ref
const detailRef = ref() // 详情 Ref

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProtocolDefinitionApi.getProtocolDefinitionPage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } catch (err) {
    message.error((err as Error).message || '获取协议定义列表失败')
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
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
  handleQuery()
}

/** 启用状态修改 */
const handleEnabledChange = async (row: ProtocolDefinitionVO) => {
  try {
    await ProtocolDefinitionApi.updateProtocolDefinition(row)
    message.success('修改成功')
  } catch (err) {
    // 失败后回退状态
    row.enabled = !row.enabled
    message.error((err as Error).message || '修改失败')
  }
}

/** 可见状态修改 */
const handleVisibleChange = async (row: ProtocolDefinitionVO) => {
  try {
    await ProtocolDefinitionApi.updateProtocolDefinition(row)
    message.success('修改成功')
  } catch (err) {
    // 失败后回退状态
    row.visible = !row.visible
    message.error((err as Error).message || '修改失败')
  }
}

/** 配置参数状态修改 */
const handleConfigurableChange = async (row: ProtocolDefinitionVO) => {
  try {
    await ProtocolDefinitionApi.updateProtocolDefinition(row)
    message.success('修改成功')
  } catch (err) {
    // 失败后回退状态
    row.configurable = !row.configurable
    message.error((err as Error).message || '修改失败')
  }
}

/** 打开表单：新增/修改 */
const openForm = (type: string, id?: number) => {
  if (formRef.value) {
    formRef.value.open(type, id)
  } else {
    console.error('ProtocolDefinitionForm ref is not available')
  }
}

/** 打开详情 */
const openDetail = async (id: number) => {
  detailRef.value.open(id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ProtocolDefinitionApi.deleteProtocolDefinition(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.confirm('是否确认导出所有协议定义数据?')
    // 发起导出
    exportLoading.value = true
    const data = await ProtocolDefinitionApi.exportProtocolDefinition(queryParams)
    download.excel(data, '协议定义.xls')
  } catch (err) {
    // 处理异常情况
    message.error((err as Error).message || '导出失败')
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  await loadProtocolCategories()
  getList()
})
</script>