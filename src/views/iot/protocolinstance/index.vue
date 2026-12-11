<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="实例名称" prop="instanceName">
        <el-input
          v-model="queryParams.instanceName"
          placeholder="请输入实例名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['iot:protocol-instance:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['iot:protocol-instance:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="实例名称" align="center" prop="instanceName" />
      <el-table-column label="期望状态" align="center" prop="desiredState">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.IOT_DESIRED_RUNTIME_STATE" :value="scope.row.desiredState" />
        </template>
      </el-table-column>
      <el-table-column label="运行状态" align="center" prop="runtimeState" width="120px">
        <template #default="scope">
          <div class="status-indicator">
            <div class="status-dot" :class="getStatusClass(scope.row.runtimeState)"></div>
            <div class="status-tooltip">
              {{ getStatusText(scope.row.runtimeState) }}
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="连接地址" align="center" prop="host" />
      <el-table-column label="连接端口" align="center" prop="port" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="240px">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">
            编辑
          </el-button>
          <el-button link type="info" @click="openDetail(scope.row.id)"> 详情 </el-button>
          <el-button
            link
            type="warning"
            @click="handleRefresh(scope.row)"
            v-hasPermi="['iot:protocol-instance:query']"
            :loading="scope.row.loading"
          >
            刷新
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['iot:protocol-instance:delete']"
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
  <ProtocolInstanceForm ref="formRef" @success="getList" />

  <!-- 详情抽屉 -->
  <ProtocolInstanceDetail
    v-model="detailVisible"
    :data="detailData"
    @edit="handleDetailEdit"
    @start="handleDetailStart"
    @stop="handleDetailStop"
  />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { ProtocolInstanceApi, ProtocolInstanceVO } from '@/api/iot/protocolinstance'
import ProtocolInstanceForm from './ProtocolInstanceForm.vue'
import ProtocolInstanceDetail from './ProtocolInstanceDetail.vue'
import { DICT_TYPE } from '@/utils/dict'

/** 协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护 列表 */
defineOptions({ name: 'ProtocolInstance' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ProtocolInstanceVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  instanceName: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const formRef = ref() // 表单 Ref
const detailVisible = ref(false) // 详情抽屉是否显示
const detailData = ref<ProtocolInstanceVO | null>(null) // 详情数据

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProtocolInstanceApi.getProtocolInstancePage(queryParams)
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

/** 打开表单：新增/修改 */
const openForm = (type: string, id?: number) => {
  if (formRef.value) {
    formRef.value.open(type, id)
  } else {
    console.error('ProtocolInstanceForm ref is not available')
  }
}

/** 打开详情 */
const openDetail = async (id: number) => {
  const data = await ProtocolInstanceApi.getProtocolInstance(id)
  detailData.value = data
  detailVisible.value = true
}

/** 详情页编辑事件 */
const handleDetailEdit = (id: number) => {
  detailVisible.value = false
  openForm('update', id)
}

/** 详情页启动事件 */
const handleDetailStart = (id: number) => {
  message.info('启动功能待实现')
}

/** 详情页停止事件 */
const handleDetailStop = (id: number) => {
  message.info('停止功能待实现')
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ProtocolInstanceApi.deleteProtocolInstance(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch (e) {}
}

/** 刷新按钮操作 */
const handleRefresh = async (row: any) => {
  try {
    // 保存当前行的 id
    const rowId = row.id
    // 设置加载状态
    row.loading = true
    // 获取最新的实例信息
    const data = await ProtocolInstanceApi.getProtocolInstance(rowId)
    // 更新列表中的数据
    const index = list.value.findIndex((item) => item.id === rowId)
    if (index !== -1) {
      // 更新对象的属性，而不是替换整个对象
      Object.assign(list.value[index], data)
    }
    message.success('刷新成功')
  } catch {
    message.error('刷新失败')
  } finally {
    // 清除加载状态
    row.loading = false
  }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await ProtocolInstanceApi.exportProtocolInstance(queryParams)
    download.excel(data, '协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护.xls')
  } catch (e) {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})

const getStatusClass = (state: string | undefined) => {
  switch (state) {
    case 'RUNNING':
      return 'status-running'
    case 'STOPPED':
      return 'status-stopped'
    case 'STARTING':
      return 'status-starting'
    case 'STOPPING':
      return 'status-stopping'
    case 'ERROR':
      return 'status-error'
    default:
      return 'status-unknown'
  }
}

const getStatusText = (state: string | undefined) => {
  switch (state) {
    case 'RUNNING':
      return '运行中'
    case 'STOPPED':
      return '已停止'
    case 'STARTING':
      return '启动中'
    case 'STOPPING':
      return '停止中'
    case 'ERROR':
      return '异常'
    default:
      return '未知'
  }
}
</script>

<style scoped>
.status-indicator {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  position: relative;
  -webkit-border-radius: 50%;
  -moz-border-radius: 50%;
  flex-shrink: 0;
}

.status-running {
  background: #67c23a;
}

.status-stopped {
  background: #909399;
}

.status-starting {
  background: #409eff;
}

.status-stopping {
  background: #e6a23c;
}

.status-error {
  background: #f56c6c;
}

.status-unknown {
  background: #909399;
}

.status-tooltip {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
  z-index: 100;
}

.status-indicator:hover .status-tooltip {
  opacity: 1;
}
</style>
