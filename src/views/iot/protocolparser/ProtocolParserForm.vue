<template>
  <el-drawer :title="dialogTitle" v-model="dialogVisible" direction="rtl" size="800px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
      class="drawer-form"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="解析器编码" prop="parserCode">
            <el-input
              v-model="formData.parserCode"
              placeholder="自动生成：Parser + 时间戳 + 随机数"
              :disabled="true"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="解析器名称" prop="parserName">
            <el-input v-model="formData.parserName" placeholder="请输入解析器名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否启用" prop="isActive">
            <el-switch v-model="formData.isActive" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="帧识别方式" prop="frameDetection">
            <el-select v-model="formData.frameDetection" placeholder="请选择帧识别方式">
              <el-option
                v-for="dict in getStrDictOptions(DICT_TYPE.IOT_FRAME_DETECTION_MODE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'header_trailer'">
        <el-col :span="12">
          <el-form-item label="包头HEX" prop="headerHex">
            <el-input v-model="formData.headerHex" placeholder="如: FFFF" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包头长度" prop="headerLength">
            <el-input-number v-model="formData.headerLength" :min="0" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'header_trailer'">
        <el-col :span="12">
          <el-form-item label="包尾HEX" prop="trailerHex">
            <el-input v-model="formData.trailerHex" placeholder="如: FA" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'header_length'">
        <el-col :span="12">
          <el-form-item label="包头HEX" prop="headerHex">
            <el-input v-model="formData.headerHex" placeholder="如: FFFF" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包头长度" prop="headerLength">
            <el-input-number v-model="formData.headerLength" :min="0" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'header_length'">
        <el-col :span="12">
          <el-form-item label="长度字段偏移" prop="lengthFieldOffset">
            <el-input-number v-model="formData.lengthFieldOffset" :min="0" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="长度字段长度" prop="lengthFieldLength">
            <el-input-number v-model="formData.lengthFieldLength" :min="0" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'fixed_length'">
        <el-col :span="12">
          <el-form-item label="固定数据长度" prop="fixedDataLength">
            <el-input-number v-model="formData.fixedDataLength" :min="0" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'delimiter'">
        <el-col :span="12">
          <el-form-item label="分隔符" prop="delimiter">
            <el-input v-model="formData.delimiter" placeholder="如: \\r\\n" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'json'">
        <el-col :span="12">
          <el-form-item label="JSON命令字段" prop="jsonCommandField">
            <el-input v-model="formData.jsonCommandField" placeholder="如: cmd" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="JSON数据字段" prop="jsonDataField">
            <el-input v-model="formData.jsonDataField" placeholder="如: data" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formData.frameDetection === 'custom'">
        <el-col :span="12">
          <el-form-item label="自定义解析器类名" prop="customParserClass">
            <el-input
              v-model="formData.customParserClass"
              placeholder="如: com.example.CustomParser"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row
        :gutter="20"
        v-if="
          formData.frameDetection === 'header_trailer' ||
          formData.frameDetection === 'header_length' ||
          formData.frameDetection === 'fixed_length'
        "
      >
        <el-col :span="12">
          <el-form-item label="字节序" prop="byteOrder">
            <el-select v-model="formData.byteOrder" placeholder="请选择字节序">
              <el-option label="大端 (big)" value="big" />
              <el-option label="小端 (little)" value="little" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="字段解析规则" prop="fieldSchema">
        <Vue3Jsoneditor v-model="formData.fieldSchema" height="300px" currentMode="code" />
      </el-form-item>
      <el-form-item label="命令码映射" prop="commandMapping">
        <Vue3Jsoneditor v-model="formData.commandMapping" height="300px" currentMode="code" />
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <Editor v-model="formData.description" height="150px" />
      </el-form-item>
    </el-form>
    <div class="drawer-footer">
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </div>
  </el-drawer>
</template>
<script setup lang="ts">
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import { ProtocolParserApi, ProtocolParserVO } from '@/api/iot/protocolparser'
import Vue3Jsoneditor from 'v3-jsoneditor/src/Vue3Jsoneditor.vue'

/** 协议解析器配置表 - 支持动态协议解析 表单 */
defineOptions({ name: 'ProtocolParserForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  creator: undefined,
  updater: undefined,
  createTime: undefined,
  updateTime: undefined,
  deleted: undefined,
  tenantId: undefined,
  parserCode: undefined,
  parserName: undefined,
  description: undefined,
  frameDetection: undefined,
  headerHex: undefined,
  headerLength: undefined,
  trailerHex: undefined,
  lengthFieldOffset: undefined,
  lengthFieldLength: undefined,
  byteOrder: undefined,
  fieldSchema: undefined,
  commandMapping: undefined,
  isActive: undefined,
  fixedDataLength: undefined,
  delimiter: undefined,
  jsonCommandField: undefined,
  jsonDataField: undefined,
  customParserClass: undefined,
  customConfig: undefined
})
const formRules = reactive({
  parserCode: [{ required: true, message: '解析器编码不能为空', trigger: 'blur' }],
  parserName: [{ required: true, message: '解析器名称不能为空', trigger: 'blur' }],
  frameDetection: [{ required: true, message: '帧识别方式不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 生成解析器编码 */
const generateParserCode = () => {
  // 只有在创建模式下才生成编码
  if (formType.value !== 'create') return

  // 使用时间戳+随机数的方式生成几乎不可能重复的标识符
  const timestamp = Date.now().toString().slice(-6) // 取时间戳后6位
  const randomNum = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, '0') // 6位随机数，不足补0
  formData.value.parserCode = `Parser${timestamp}${randomNum}`
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()

  // 创建时自动生成解析器编码
  if (type === 'create') {
    generateParserCode()
  }

  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProtocolParserApi.getProtocolParser(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProtocolParserVO
    if (formType.value === 'create') {
      await ProtocolParserApi.createProtocolParser(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProtocolParserApi.updateProtocolParser(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    parserCode: undefined,
    parserName: undefined,
    description: undefined,
    frameDetection: undefined,
    headerHex: undefined,
    headerLength: undefined,
    trailerHex: undefined,
    lengthFieldOffset: undefined,
    lengthFieldLength: undefined,
    byteOrder: undefined,
    fieldSchema: undefined,
    commandMapping: undefined,
    isActive: undefined,
    fixedDataLength: undefined,
    delimiter: undefined,
    jsonCommandField: undefined,
    jsonDataField: undefined,
    customParserClass: undefined,
    customConfig: undefined
  }
  formRef.value?.resetFields()
}
</script>

<style scoped>
:deep(.jsoneditor-poweredBy) {
  display: none !important;
}

.drawer-form {
  padding-bottom: 80px;
}

.drawer-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: white;
  border-top: 1px solid #eee;
  text-align: right;
}
</style>
