<template>
  <el-drawer
    :title="dialogTitle"
    v-model="dialogVisible"
    direction="rtl"
    size="800px"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="160px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="协议唯一标识" prop="code">
            <el-input 
              v-model="formData.code" 
              :disabled="true"
              placeholder="自动生成：ProtocolCode + 时间戳 + 随机数"
            >
              <template #append>
                <el-button 
                  v-if="formType === 'create'" 
                  @click="generateCode"
                >
                  生成
                </el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="协议名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入协议名称" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="协议分类" prop="categoryCode">
            <el-select 
              v-model="formData.categoryCode" 
              placeholder="请选择协议分类"
              clearable
            >
              <el-option
                v-for="category in protocolCategories"
                :key="category.code"
                :label="category.name"
                :value="category.code"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="传输类型" prop="transportType">
            <el-select v-model="formData.transportType" placeholder="请选择传输类型">
              <el-option
                v-for="dict in getStrDictOptions(DICT_TYPE.IOT_TRANSPORT_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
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
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="允许配置参数" prop="configurable">
            <el-radio-group v-model="formData.configurable">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="默认监听端口" prop="defaultPort">
            <el-input v-model.number="formData.defaultPort" placeholder="请输入默认监听端口（可为空）" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="默认协议配置模板" prop="defaultConfig">
        <el-input 
          v-model="formData.defaultConfig" 
          type="textarea"
          :rows="4"
          placeholder='请输入默认协议配置模板（JSON），例如：{"param1": "value1"}' 
        />
      </el-form-item>
      
      <el-form-item label="协议描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="4"
          placeholder="请输入协议描述"
        />
      </el-form-item>
    </el-form>
    <div class="flex justify-end">
      <el-button @click="cancel">取 消</el-button>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
    </div>
  </el-drawer>
</template>
<script setup lang="ts">
import { ProtocolDefinitionApi, ProtocolDefinitionVO } from '@/api/iot/protocoldefinition/index'
import { ProtocolCategoryApi, ProtocolCategoryVO } from '@/api/iot/protocolcategory/index'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'

/** 协议定义 表单 */
defineOptions({ name: 'ProtocolDefinitionForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的显示状态
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const protocolCategories = ref<ProtocolCategoryVO[]>([]) // 协议分类列表

// 获取协议分类列表
const loadProtocolCategories = async () => {
  try {
    const res = await ProtocolCategoryApi.getProtocolCategoryPage({ pageSize: 100 })
    protocolCategories.value = res.list || []
  } catch (err) {
    message.error('获取协议分类列表失败')
  }
}

// JSON格式验证函数
const validateJson = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback()
    return
  }
  try {
    JSON.parse(value)
    callback()
  } catch (err) {
    callback(new Error('请输入有效的JSON格式数据'))
  }
}

const formData = ref({
  id: undefined as number | undefined,
  code: '',
  name: '',
  categoryCode: undefined as string | undefined,
  enabled: true,
  visible: true,
  configurable: true,
  defaultPort: undefined as number | undefined,
  defaultConfig: '',
  transportType: '',
  description: ''
})
const formRules = reactive({
  code: [{ required: true, message: '协议唯一标识不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '协议名称不能为空', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '协议分类不能为空', trigger: 'blur' }],
  enabled: [{ required: true, message: '是否在系统中启用（系统级）不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否对前端可见不能为空', trigger: 'blur' }],
  configurable: [{ required: true, message: '是否允许配置参数不能为空', trigger: 'blur' }],
  defaultConfig: [
    { validator: validateJson, trigger: 'blur' }
  ]
})
const formRef = ref() // 表单 Ref

// 定义事件
const emit = defineEmits<{
  success: [] // 表单提交成功事件
}>()

/** 生成协议标识 */
const generateCode = () => {
  // 使用时间戳+随机数的方式生成几乎不可能重复的标识符
  const timestamp = Date.now().toString().slice(-6) // 取时间戳后6位
  const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0') // 6位随机数，不足补0
  formData.value.code = `ProtocolCode${timestamp}${randomNum}`
}

/** 打开表单 */
const open = async (type: string, id?: number) => {
  formType.value = type
  dialogTitle.value = type === 'create' ? '新增协议定义' : '修改协议定义'
  resetForm()
  // 加载协议分类列表
  await loadProtocolCategories()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProtocolDefinitionApi.getProtocolDefinition(id)
      // 如果defaultConfig为空，则设置默认值
      if (!formData.value.defaultConfig) {
        formData.value.defaultConfig = '{}'
      }
    } finally {
      formLoading.value = false
    }
  } else {
    // 新增时生成默认编码
    generateCode()
  }
  dialogVisible.value = true
}

/** 重置表单 */
const resetForm = () => {
  formRef.value?.resetFields()
  formData.value = {
    id: undefined,
    code: '',
    name: '',
    categoryCode: undefined,
    enabled: true,
    visible: true,
    configurable: true,
    defaultPort: undefined,
    defaultConfig: '',
    transportType: '',
    description: ''
  }
  
  // 如果是创建模式，生成一个新的编码
  if (formType.value === 'create') {
    generateCode()
  }
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  await formRef.value.validate()

  // 提交请求
  formLoading.value = true
  try {
    // 处理defaultConfig字段，如果为空则使用默认值{}
    const submitData = { ...formData.value }
    if (!submitData.defaultConfig) {
      submitData.defaultConfig = '{}'
    }
    
    const data = submitData as unknown as ProtocolDefinitionVO
    if (formType.value === 'create') {
      await ProtocolDefinitionApi.createProtocolDefinition(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProtocolDefinitionApi.updateProtocolDefinition(data)
      message.success(t('common.updateSuccess'))
    }
    // 发送操作成功的事件
    emit('success')
    // 关闭弹窗
    dialogVisible.value = false
  } finally {
    formLoading.value = false
  }
}

/** 取消按钮 */
const cancel = () => {
  dialogVisible.value = false
}

// 暴露方法
defineExpose({ open })
</script>