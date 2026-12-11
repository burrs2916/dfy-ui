<template>
  <el-drawer
    :title="dialogTitle"
    v-model="dialogVisible"
    size="500px"
    direction="rtl"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="上级分类" prop="parentId">
        <el-tree-select
          v-model="formData.parentId"
          :data="processedCategoryOptions"
          :props="defaultProps"
          :render-after-expand="false"
          placeholder="请选择上级分类"
          check-strictly
          default-expand-all
          :disabled="isAddingSubCategory"
        />
      </el-form-item>
      <el-form-item label="分类名字" prop="name">
        <el-input v-model="formData.name" placeholder="请输入分类名字" />
      </el-form-item>
      <el-form-item label="分类排序" prop="sort">
        <el-input-number 
          v-model="formData.sort" 
          placeholder="请输入分类排序" 
          :disabled="isAddingSubCategory"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="分类状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="分类描述" prop="description">
        <el-input type="textarea" v-model="formData.description" placeholder="请输入分类描述" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </el-drawer>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { ProductCategoryApi, ProductCategoryVO } from '@/api/iot/product/category'
import { CommonStatusEnum } from '@/utils/constants'

/** IoT 产品分类 表单 */
defineOptions({ name: 'ProductCategoryForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

// 定义props接收上级分类数据
const props = defineProps<{
  categoryOptions: any[]
}>()

const dialogVisible = ref(false) // 弹窗是否显示
const dialogTitle = ref('') // 弹窗标题
const formLoading = ref(false) // 表单加载状态：1）修改时的数据加载；2）提交按钮禁用
const formType = ref('') // 表单类型：create - 新增；update - 修改
const isAddingSubCategory = ref(false) // 是否是添加子分类
const formData = ref({
  id: undefined,
  parentId: 0,
  name: undefined,
  sort: 0,
  status: CommonStatusEnum.ENABLE,
  description: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '分类名字不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '分类状态不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '分类排序不能为空', trigger: 'blur' }]
})

// 处理分类选项数据，确保正确的树形结构
const processedCategoryOptions = computed(() => {
  if (!props.categoryOptions || props.categoryOptions.length === 0) {
    return []
  }

  // 直接使用传入的已经处理好的树形结构数据
  return props.categoryOptions
})

// 树选择器的默认属性配置
const defaultProps = {
  children: 'children',
  label: 'name',
  value: 'id'
}
const formRef = ref() // 表单引用

/** 处理关闭事件 */
const handleClose = (done: () => void) => {
  // 可以在这里添加关闭前的确认逻辑
  done()
}

/** 打开抽屉 */
const open = async (type: string, id?: number, parentId?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  isAddingSubCategory.value = parentId !== undefined
  resetForm()

  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProductCategoryApi.getProductCategory(id)
    } finally {
      formLoading.value = false
    }
  } else if (parentId !== undefined) {
    // 创建子分类时，设置父分类ID
    formData.value.parentId = parentId
    // 计算排序值：子分类数量 + 1
    await calculateSort(parentId)
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开抽屉

/** 计算排序值 */
const calculateSort = async (parentId: number) => {
  try {
    // 获取所有分类
    const allCategories = await ProductCategoryApi.getProductCategoryList({})

    // 找到父分类
    const parentCategory = allCategories.find(item => item.id === parentId)

    if (parentCategory) {
      // 计算子分类数量
      const countChildren = (parentId: number, categories: any[]): number => {
        return categories.filter(item => item.parentId === parentId).length + 
               categories.filter(item => item.parentId === parentId)
                 .reduce((sum, item) => sum + countChildren(item.id, categories), 0)
      }

      // 设置排序值为子分类数量 + 1
      formData.value.sort = countChildren(parentId, allCategories) + 1
    }
  } catch (error) {
    console.error('计算排序值失败:', error)
    // 默认设置为1
    formData.value.sort = 1
  }
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，表示操作成功
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProductCategoryVO
    if (formType.value === 'create') {
      // console.log(data);
      await ProductCategoryApi.createProductCategory(data)
      message.success('创建成功')
    } else {
      await ProductCategoryApi.updateProductCategory(data)
      message.success('更新成功')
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
    parentId: 0,
    name: undefined,
    sort: 0,
    status: CommonStatusEnum.ENABLE,
    description: undefined
  }
  formRef.value?.resetFields()
}
</script>