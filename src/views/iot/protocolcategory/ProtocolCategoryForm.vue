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
      label-width="120px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分类标识" prop="code">
            <el-input 
              v-model="formData.code" 
              :disabled="true"
              placeholder="自动生成：CategoryCode + 时间戳 + 随机数"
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
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入分类名称" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="显示顺序" prop="sort">
            <el-input-number v-model="formData.sort" controls-position="right" :min="0" placeholder="请输入显示顺序（数值越小越靠前）" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否可见" prop="visible">
            <el-radio-group v-model="formData.visible">
              <el-radio :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="分类描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 6 }"
          placeholder="请输入分类描述"
        />
      </el-form-item>
      
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 6 }"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </el-drawer>
</template>
<script setup lang="ts">
import { ProtocolCategoryApi, ProtocolCategoryVO } from '@/api/iot/protocolcategory'

/** 协议分类 表单 */
defineOptions({ name: 'ProtocolCategoryForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined as number | undefined,
  code: '',
  name: '',
  description: '',
  remark: '',
  sort: 0,
  visible: 1 // 保持与后端一致的数字类型
})
const formRules = reactive({
  code: [{ required: true, message: '分类标识，不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '分类名称不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '显示顺序（数值越小越靠前）不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否对前端可见：1-是，0-否不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 生成分类标识 */
const generateCode = () => {
  // 使用时间戳+随机数的方式生成几乎不可能重复的标识符
  const timestamp = Date.now().toString().slice(-6) // 取时间戳后6位
  const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0') // 6位随机数，不足补0
  formData.value.code = `CategoryCode${timestamp}${randomNum}`
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await ProtocolCategoryApi.getProtocolCategory(id)
      // 确保 visible 字段类型一致（后端返回 boolean，前端使用 number）
      formData.value = {
        ...data,
        visible: data.visible ? 1 : 0
      } as ProtocolCategoryVO & { visible: number }
    } finally {
      formLoading.value = false
    }
  } else {
    // 新增时生成默认编码
    generateCode()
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
    // 确保提交给后端的数据类型正确，visible 保持为数字类型 1 或 0
    const data = {
      ...formData.value,
      visible: formData.value.visible
    } as unknown as ProtocolCategoryVO
    
    if (formType.value === 'create') {
      await ProtocolCategoryApi.createProtocolCategory(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProtocolCategoryApi.updateProtocolCategory(data)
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
    code: '',
    name: '',
    description: '',
    remark: '',
    sort: 0,
    visible: 1
  }
  formRef.value?.resetFields()
  
  // 如果是创建模式，生成一个新的编码
  if (formType.value === 'create') {
    generateCode()
  }
}
</script>