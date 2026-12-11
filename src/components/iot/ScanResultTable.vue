<template>
  <div class="scan-result-table">
    <div class="flex justify-between items-center mb-2">
      <div class="text-lg font-bold">
        {{ title }} ({{ scanResults.length }})
      </div>
      <div v-if="showActions">
        <el-button size="small" @click="clearResults">
          <Icon icon="ep:delete" class="mr-5px" />
          清空结果
        </el-button>
        <el-button size="small" type="primary" @click="batchImport" :disabled="selectedDevices.length === 0">
          <Icon icon="ep:plus" class="mr-5px" />
          批量导入 ({{ selectedDevices.length }})
        </el-button>
      </div>
    </div>

    <el-table
      v-loading="tableLoading"
      :data="scanResults"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      border
      stripe
      highlight-current-row
    >
      <el-table-column type="selection" width="55" v-if="showSelection" />
      <el-table-column prop="ip" label="IP地址" width="120" />
      <el-table-column prop="port" label="端口" width="80" />
      <el-table-column prop="protocol" label="协议" width="100">
        <template #default="scope">
          <el-tag :type="getSafeProtocolTagType(scope.row.protocol as string)">
            {{ scope.row.protocol }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="deviceType" label="设备类型" width="120" v-if="showDeviceType" />
      <el-table-column prop="manufacturer" label="制造商" width="120" v-if="showManufacturer" />
      <el-table-column prop="connectTime" label="连接时间" width="160" v-if="showConnectTime">
        <template #default="scope">
          {{ formatDate(scope.row.connectTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120">
        <template #default="scope">
          <div v-if="scope.row.errorCode">
            <el-tag type="danger">
              {{ getErrorStatusMessage(scope.row.errorCode, scope.row.errorMessage) }}
            </el-tag>
          </div>
          <div v-else>
            <el-tag :type="scope.row.status === 'online' ? 'success' : 'danger'">
              {{ scope.row.status === 'online' ? '在线' : '离线' }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="scope">
          <el-button type="primary" link @click="importDevice(scope.row)">导入</el-button>
          <el-button type="primary" link @click="testConnection(scope.row)">测试连接</el-button>
          <el-button type="primary" link @click="detectProtocol(scope.row)">识别协议</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref } from 'vue'
import { getProtocolTagType } from '@/utils/PassiveScanUtils'

// 确保类型安全的协议标签类型获取函数
const getSafeProtocolTagType = (protocol: string) => {
  return getProtocolTagType(protocol) as 'success' | 'warning' | 'info' | 'primary' | 'danger';
}

const props = defineProps({
  title: { type: String, required: true },
  scanResults: { type: Array, required: true },
  tableLoading: { type: Boolean, default: false },
  showSelection: { type: Boolean, default: true },
  showActions: { type: Boolean, default: true },
  showDeviceType: { type: Boolean, default: true },
  showManufacturer: { type: Boolean, default: true },
  showConnectTime: { type: Boolean, default: false }
})

// 定义选中设备状态
const selectedDevices = ref<any[]>([])

const emits = defineEmits(['selection-change', 'clear-results', 'batch-import', 'import-device', 'test-connection', 'detect-protocol'])

const handleSelectionChange = (val: any[]) => {
  emits('selection-change', val)
}

const clearResults = () => {
  emits('clear-results')
}

const batchImport = () => {
  emits('batch-import')
}

const importDevice = (row: any) => {
  emits('import-device', row)
}

const testConnection = (row: any) => {
  emits('test-connection', row)
}

const detectProtocol = (row: any) => {
  emits('detect-protocol', row)
}

// 根据错误码获取错误状态消息
const getErrorStatusMessage = (errorCode: number, errorMessage?: string): string => {
  switch (errorCode) {
    case -1:
      return `数据解析错误: ${errorMessage || '未知错误'}`;
    case -2:
      return `连接异常: ${errorMessage || '未知错误'}`;
    case -3:
      return `超时错误: ${errorMessage || '扫描超时'}`;
    case -4:
      return `端口解析错误: ${errorMessage || '无效的端口范围'}`;
    default:
      return `错误 (${errorCode}): ${errorMessage || '未知错误'}`;
  }
}

// 格式化日期函数，需要从父组件或工具函数导入
const formatDate = (dateString: any) => {
  // 实际实现应使用项目中的日期格式化工具
  if (!dateString) return ''
  return new Date(dateString).toLocaleString()
}

// 错误信息格式化函数
const formatErrorCode = (errorCode: number, errorMessage: string) => {
  switch (errorCode) {
    case -1:
      return `数据解析错误: ${errorMessage || '未知错误'}`;
    case -2:
      return `连接异常: ${errorMessage || '未知错误'}`;
    case -3:
      return `超时错误: ${errorMessage || '扫描超时'}`;
    case -4:
      return `端口解析错误: ${errorMessage || '无效的端口范围'}`;
    default:
      return `错误 (${errorCode}): ${errorMessage || '未知错误'}`;
  }
}
</script>