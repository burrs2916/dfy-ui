<template>
  <el-drawer
    v-model="visible"
    :title="`协议实例详情 - ${formData?.instanceName || '未命名实例'}`"
    size="50%"
    @close="handleClose"
  >
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="基本信息" name="basic">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><InfoFilled /></el-icon>
              <span>基本信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="实例名称">
              <el-icon class="field-icon"><Document /></el-icon>
              {{ formData?.instanceName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="实例编码">
              <el-icon class="field-icon"><Key /></el-icon>
              <el-tooltip :content="formData?.instanceCode" placement="top">
                <span class="text-truncate" @click="copyText(formData?.instanceCode)">
                  {{ truncateText(formData?.instanceCode, 15) }}
                </span>
              </el-tooltip>
            </el-descriptions-item>
            <el-descriptions-item label="协议解析器">
              <el-icon class="field-icon"><Setting /></el-icon>
              {{ formData?.parser?.parserName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="连接类型">
              <el-icon class="field-icon"><Connection /></el-icon>
              <dict-tag :type="DICT_TYPE.IOT_ENDPOINT_ROLE" :value="formData?.role" />
            </el-descriptions-item>
            <el-descriptions-item label="协议定义CODE">
              <el-icon class="field-icon"><DocumentCopy /></el-icon>
              <el-tooltip :content="formData?.protocolCode" placement="top">
                <span class="text-truncate" @click="copyText(formData?.protocolCode)">
                  {{ truncateText(formData?.protocolCode, 15) }}
                </span>
              </el-tooltip>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="运行状态" name="runtime">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><Monitor /></el-icon>
              <span>运行状态</span>
            </div>
          </template>
          <el-row :gutter="20" class="status-cards">
            <el-col :span="8">
              <div class="status-card">
                <div class="status-card-title">期望状态</div>
                <div class="status-card-value">
                  <dict-tag
                    :type="DICT_TYPE.IOT_DESIRED_RUNTIME_STATE"
                    :value="formData?.desiredState"
                  />
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="status-card">
                <div class="status-card-title">运行状态</div>
                <div class="status-card-value">
                  <div class="status-indicator">
                    <div class="status-dot" :class="getStatusClass(formData?.runtimeState)"></div>
                    <div class="status-tooltip">{{ getStatusText(formData?.runtimeState) }}</div>
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="status-card">
                <div class="status-card-title">错误次数</div>
                <div class="status-card-value">
                  <el-tag :type="formData?.errorCount > 0 ? 'danger' : 'success'">
                    {{ formData?.errorCount || 0 }}
                  </el-tag>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-divider />
          <el-descriptions :column="1" border>
            <el-descriptions-item label="最后心跳时间">
              <el-icon class="field-icon"><Clock /></el-icon>
              {{ formData?.lastHeartbeat ? formatDate(formData.lastHeartbeat) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="最近一次错误信息" :span="2">
              <el-icon class="field-icon"><Warning /></el-icon>
              <span :class="{ 'error-text': formData?.lastError }">
                {{ formData?.lastError || '无' }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="控制指令版本号">
              <el-icon class="field-icon"><Sort /></el-icon>
              {{ formData?.controlVersion || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="网络配置" name="network">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><Connection /></el-icon>
              <span>网络配置</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="连接地址">
              <el-icon class="field-icon"><Position /></el-icon>
              {{ formData?.host || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="连接端口">
              <el-icon class="field-icon"><DataLine /></el-icon>
              {{ formData?.port || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="Rust运行实例ID">
              <el-icon class="field-icon"><Cpu /></el-icon>
              {{ formData?.runtimeId || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="formData?.nodeId" label="节点ID">
              <el-icon class="field-icon"><Monitor /></el-icon>
              {{ formData?.nodeId }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="配置信息" name="config">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><Setting /></el-icon>
              <span>配置信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="实例级配置" :span="2">
              <el-icon class="field-icon"><Files /></el-icon>
              <pre class="config-content">{{ formData?.config || '-' }}</pre>
            </el-descriptions-item>
            <el-descriptions-item label="是否启用">
              <el-icon class="field-icon"><Switch /></el-icon>
              <el-tag :type="formData?.enabled ? 'success' : 'info'">
                {{ formData?.enabled ? '是' : '否' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="是否对前端展示">
              <el-icon class="field-icon"><View /></el-icon>
              <el-tag :type="formData?.visible ? 'success' : 'info'">
                {{ formData?.visible ? '是' : '否' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              <el-icon class="field-icon"><Clock /></el-icon>
              {{ formData?.createTime ? formatDate(formData.createTime) : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleEdit">编辑</el-button>
        <el-button v-if="formData?.runtimeState === 'STOPPED'" type="success" @click="handleStart">
          启动
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ProtocolInstanceApi, ProtocolInstanceVO } from '@/api/iot/protocolinstance'
import { formatDate } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'
import { useMessage } from '@/hooks/web/useMessage'
import {
  InfoFilled,
  Document,
  Key,
  Connection,
  DocumentCopy,
  Monitor,
  Clock,
  Warning,
  Sort,
  Position,
  DataLine,
  Cpu,
  Setting,
  Files,
  Switch,
  View
} from '@element-plus/icons-vue'

defineOptions({ name: 'ProtocolInstanceDetail' })

const message = useMessage()

const props = defineProps<{
  modelValue: boolean
  data: ProtocolInstanceVO | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'edit', id: number): void
  (e: 'start', id: number): void
  (e: 'stop', id: number): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const activeTab = ref('basic')
const formData = computed(() => props.data)

const handleClose = () => {
  visible.value = false
}

const handleEdit = () => {
  if (formData.value?.id) {
    emit('edit', formData.value.id)
  }
}

const handleStart = () => {
  if (formData.value?.id) {
    emit('start', formData.value.id)
  }
}

const handleStop = () => {
  if (formData.value?.id) {
    emit('stop', formData.value.id)
  }
}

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

const truncateText = (text: string | undefined, maxLength: number) => {
  if (!text) return '-'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const copyText = async (text: string | undefined) => {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    message.success('复制成功')
  } catch {
    message.error('复制失败')
  }
}
</script>

<style scoped>
.detail-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.field-icon {
  margin-right: 8px;
  color: #409eff;
}

.status-cards {
  margin-bottom: 20px;
}

.status-card {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s;
}

.status-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.status-card-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 12px;
}

.status-card-value {
  font-size: 18px;
  font-weight: 500;
}

.error-text {
  color: #f56c6c;
}

.config-content {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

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

.text-truncate {
  cursor: pointer;
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.3s;
}

.text-truncate:hover {
  color: #409eff;
}
</style>
