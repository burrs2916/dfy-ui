<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="节点名称" prop="nodeName">
        <el-input
          v-model="queryParams.nodeName"
          placeholder="请输入节点名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="在线状态" prop="online">
        <el-select
          v-model="queryParams.online"
          placeholder="请选择在线状态"
          clearable
          class="!w-240px"
        >
          <el-option label="在线" :value="true" />
          <el-option label="离线" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['iot:edge-node:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['iot:edge-node:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="节点名称" align="center" prop="nodeName">
        <template #default="scope">
          {{ scope.row.nodeName || '未命名节点' }}
        </template>
      </el-table-column>
      <el-table-column label="在线状态" align="center" prop="online">
        <template #default="scope">
          <el-tag v-if="scope.row.online" type="success">在线</el-tag>
          <el-tag v-else type="danger">离线</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="最后离线时间"
        align="center"
        prop="lastOfflineTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="240px">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">
            编辑
          </el-button>
          <el-button link type="info" @click="handleDetail(scope.row)"> 详细 </el-button>
          <el-button link type="warning" @click="handleRefresh(scope.row, scope.$index)">
            刷新
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['iot:edge-node:delete']"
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
  <EdgeNodeForm ref="formRef" @success="getList" />

  <!-- 详细信息抽屉 -->
  <EdgeNodeDetail v-model="detailVisible" :data="detailData" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { EdgeNodeApi, EdgeNodeVO } from '@/api/iot/edgenode'
import EdgeNodeForm from './EdgeNodeForm.vue'
import EdgeNodeDetail from './EdgeNodeDetail.vue'

/** 节点信息 列表 */
defineOptions({ name: 'EdgeNode' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<EdgeNodeVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  nodeName: undefined,
  online: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 详细信息相关
const detailVisible = ref(false)
const detailData = ref<EdgeNodeVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await EdgeNodeApi.getEdgeNodePage(queryParams)
    list.value = data.list
    total.value = data.total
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 查看详细信息 */
const handleDetail = async (row: EdgeNodeVO) => {
  try {
    const data = await EdgeNodeApi.getEdgeNode(row.id)
    detailData.value = data
    detailVisible.value = true
  } catch {}
}

/** 刷新单个节点 */
const handleRefresh = async (row: EdgeNodeVO, index: number) => {
  try {
    const data = await EdgeNodeApi.refreshEdgeNode(row.id)
    list.value[index] = data
    message.success('刷新成功')
  } catch {}
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await EdgeNodeApi.deleteEdgeNode(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await EdgeNodeApi.exportEdgeNode(queryParams)
    download.excel(data, '节点信息.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
