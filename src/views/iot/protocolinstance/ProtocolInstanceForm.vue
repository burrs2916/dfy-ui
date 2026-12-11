<template>
  <el-drawer :title="dialogTitle" v-model="dialogVisible" direction="rtl" size="800px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="140px"
      v-loading="formLoading"
    >
      <el-form-item label="连接类型" prop="role">
        <el-select
          v-model="formData.role"
          placeholder="请选择连接类型"
          clearable
          :disabled="formType === 'update'"
        >
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.IOT_ENDPOINT_ROLE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="协议定义" prop="protocolCode">
        <el-select
          v-model="formData.protocolCode"
          placeholder="请选择协议定义"
          clearable
          @change="generateInstanceCode"
          :disabled="formType === 'update'"
        >
          <el-option
            v-for="protocol in protocolDefinitions"
            :key="protocol.code"
            :label="protocol.name"
            :value="protocol.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="协议解析器" prop="parserCode">
        <el-select v-model="formData.parserCode" placeholder="请选择协议解析器" clearable>
          <el-option
            v-for="parser in protocolParsers"
            :key="parser.parserCode"
            :label="parser.parserName"
            :value="parser.parserCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="实例编码" prop="instanceCode">
        <el-input
          v-model="formData.instanceCode"
          placeholder="自动生成：ProtocolInstance + 协议代码 + 随机数"
          :disabled="formType !== 'create'"
        >
          <template #append>
            <el-button v-if="formType === 'create'" @click="generateInstanceCode"> 生成 </el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="实例名称" prop="instanceName">
        <el-input v-model="formData.instanceName" placeholder="请输入实例名称" />
      </el-form-item>
      <el-form-item label="期望状态" prop="desiredState">
        <el-select v-model="formData.desiredState" placeholder="请选择期望状态" clearable>
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.IOT_DESIRED_RUNTIME_STATE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="控制指令版本号" prop="controlVersion">
        <el-input-number
          v-model="formData.controlVersion"
          controls-position="right"
          :min="0"
          placeholder="请输入控制指令版本号"
          class="w-full"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="连接地址" prop="host">
            <el-input v-model="formData.host" placeholder="请输入连接地址" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="连接端口" prop="port">
            <el-input-number
              v-model="formData.port"
              controls-position="right"
              :min="0"
              placeholder="请输入连接端口"
              class="w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否启用" prop="enabled">
            <el-radio-group v-model="formData.enabled">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否可见" prop="visible">
            <el-radio-group v-model="formData.visible">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="边缘节点" prop="nodeId">
        <el-select v-model="formData.nodeId" placeholder="请选择边缘节点" clearable>
          <el-option
            v-for="node in edgeNodes"
            :key="node.nodeId"
            :label="node.nodeName"
            :value="node.nodeId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="配置(JSON)" prop="config">
        <Vue3Jsoneditor v-model="formData.config" height="300px" currentMode="code" />
      </el-form-item>
    </el-form>
    <div class="flex justify-end">
      <el-button @click="cancel">取 消</el-button>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ProtocolInstanceApi, ProtocolInstanceVO } from '@/api/iot/protocolinstance'
import { ProtocolDefinitionApi, ProtocolDefinitionVO } from '@/api/iot/protocoldefinition'
import { EdgeNodeApi, EdgeNodeVO } from '@/api/iot/edgenode'
import { ProtocolParserApi, ProtocolParserVO } from '@/api/iot/protocolparser'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import Vue3Jsoneditor from 'v3-jsoneditor/src/Vue3Jsoneditor.vue'

/** 协议运行实例表 - 支持平台级和租户级实例，具备并发控制和端口冲突防护 表单 */
defineOptions({ name: 'ProtocolInstanceForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const protocolDefinitions = ref<ProtocolDefinitionVO[]>([]) // 协议定义列表
const protocolParsers = ref<ProtocolParserVO[]>([]) // 协议解析器列表
const edgeNodes = ref<EdgeNodeVO[]>([]) // 边缘节点列表

// 获取边缘节点列表
const loadEdgeNodes = async () => {
  try {
    const res = await EdgeNodeApi.getEdgeNodeList()
    edgeNodes.value = res || []
  } catch (err) {
    message.error('获取边缘节点列表失败')
  }
}

// 获取协议定义列表
const loadProtocolDefinitions = async () => {
  try {
    const res = await ProtocolDefinitionApi.getProtocolDefinitionPage({ pageSize: 100 })
    protocolDefinitions.value = res.list || []
  } catch (err) {
    message.error('获取协议定义列表失败')
  }
}

// 获取协议解析器列表
const loadProtocolParsers = async () => {
  try {
    const res = await ProtocolParserApi.getEnabledProtocolParsers()
    protocolParsers.value = res || []
  } catch (err) {
    message.error('获取协议解析器列表失败')
  }
}

/** 生成实例编码 */
const generateInstanceCode = () => {
  // 只有在创建模式下才生成编码
  if (formType.value !== 'create') return

  // 检查是否选择了协议定义
  if (!formData.value.protocolCode) {
    message.warning('请先选择协议定义')
    return
  }

  // 使用时间戳+随机数的方式生成几乎不可能重复的标识符
  const timestamp = Date.now().toString().slice(-6) // 取时间戳后6位
  const randomNum = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, '0') // 6位随机数，不足补0
  formData.value.instanceCode = `ProtocolInstance${formData.value.protocolCode}${timestamp}${randomNum}`
}

const formData = ref({
  id: undefined,
  role: undefined as string | undefined, // 连接类型：SERVER / CLIENT / INTERNAL
  protocolCode: undefined,
  parserCode: undefined,
  protocolDefinitionId: undefined,
  instanceCode: undefined as string | undefined,
  instanceName: undefined,
  desiredState: undefined,
  runtimeState: 'STOPPED',
  controlVersion: undefined,
  host: undefined,
  port: undefined,
  config: undefined,
  runtimeId: undefined,
  lastHeartbeat: undefined,
  lastError: undefined,
  errorCount: undefined,
  nodeId: undefined,
  enabled: undefined,
  visible: undefined
})
const formRules = reactive({
  role: [{ required: true, message: '连接类型不能为空', trigger: 'blur' }],
  protocolCode: [{ required: true, message: '协议定义CODE不能为空', trigger: 'blur' }],
  instanceCode: [
    {
      required: true,
      message: '实例编码，建议格式: {protocol_code}-{transport}-{port}不能为空',
      trigger: 'blur'
    }
  ],
  instanceName: [{ required: true, message: '实例名称不能为空', trigger: 'blur' }],
  desiredState: [{ required: true, message: '期望状态：STOPPED/RUNNING不能为空', trigger: 'blur' }],
  controlVersion: [
    { required: true, message: '控制指令版本号，用于并发控制不能为空', trigger: 'blur' }
  ],
  host: [{ required: true, message: '连接地址不能为空', trigger: 'blur' }],
  port: [{ required: true, message: '连接端口不能为空', trigger: 'blur' }],
  errorCount: [{ required: true, message: '错误次数累计不能为空', trigger: 'blur' }],
  nodeId: [{ required: true, message: '节点ID不能为空', trigger: 'blur' }],
  enabled: [{ required: true, message: '是否允许该实例运行不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否对前端展示不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 加载协议定义列表
  await loadProtocolDefinitions()
  // 加载协议解析器列表
  await loadProtocolParsers()
  // 加载边缘节点列表
  await loadEdgeNodes()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await ProtocolInstanceApi.getProtocolInstance(id)
      // 保留原有的formData结构，只更新来自API的数据
      Object.assign(formData.value, data)
    } finally {
      formLoading.value = false
    }
  } else {
    // 新增时设置运行状态默认值为STOPPED
    formData.value.runtimeState = 'STOPPED'
    // 如果已选择协议定义，则生成实例编码
    if (formData.value.protocolCode) {
      generateInstanceCode()
    }
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    role: undefined as string | undefined, // 连接类型：SERVER / CLIENT / INTERNAL
    protocolCode: undefined,
    parserCode: undefined,
    protocolDefinitionId: undefined,
    instanceCode: undefined as string | undefined,
    instanceName: undefined,
    desiredState: undefined,
    runtimeState: 'STOPPED', // 默认设置为STOPPED
    controlVersion: undefined,
    host: undefined,
    port: undefined,
    config: undefined,
    runtimeId: undefined,
    lastHeartbeat: undefined,
    lastError: undefined,
    errorCount: undefined,
    nodeId: undefined,
    enabled: undefined,
    visible: undefined
  }
  formRef.value?.resetFields()
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  await formRef.value.validate()

  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProtocolInstanceVO
    if (formType.value === 'create') {
      await ProtocolInstanceApi.createProtocolInstance(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProtocolInstanceApi.updateProtocolInstance(data)
      message.success(t('common.updateSuccess'))
    }
    // 关闭弹窗
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 取消按钮 */
const cancel = () => {
  dialogVisible.value = false
}

// 定义事件
const emit = defineEmits<{
  success: [] // 表单提交成功事件
}>()

// 暴露方法
defineExpose({ open })
</script>

<style scoped>
:deep(.jsoneditor-poweredBy) {
  display: none !important;
}
</style>
