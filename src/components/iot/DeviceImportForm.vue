<template>
  <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
    <!-- 批量导入特有字段 -->
    <el-form-item v-if="isBatchImport" label="名称前缀" prop="namePrefix">
      <el-input v-model="formData.namePrefix" placeholder="设备名称前缀，例如：device_" />
    </el-form-item>

    <!-- 公共字段 -->
    <el-form-item label="产品" prop="productId" required>
      <el-select 
        v-model="formData.productId" 
        placeholder="请选择产品" 
        filterable 
        @change="handleProductChange"
      >
        <el-option 
          v-for="item in products" 
          :key="item.id" 
          :label="item.name" 
          :value="item.id" 
        />
      </el-select>
    </el-form-item>

    <el-form-item label="设备类型" prop="deviceType">
      <el-select v-model="formData.deviceType" placeholder="请选择设备类型">
        <el-option
          v-for="dict in deviceTypeOptions"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item>

    <!-- 单个导入特有字段 -->
    <template v-if="!isBatchImport">
      <el-form-item label="设备名称" prop="deviceName" required>
        <el-input v-model="formData.deviceName" placeholder="请输入设备名称" />
      </el-form-item>

      <el-form-item label="IP地址" prop="ipAddress">
        <el-input v-model="formData.ipAddress" placeholder="设备IP地址" :disabled="!canEditNetworkInfo" />
      </el-form-item>

      <el-form-item label="端口" prop="port">
        <el-input v-model="formData.port" placeholder="设备端口" :disabled="!canEditNetworkInfo" />
      </el-form-item>

      <el-form-item label="协议" prop="protocol">
        <el-input v-model="formData.protocol" placeholder="设备协议" :disabled="!canEditNetworkInfo" />
      </el-form-item>

      <el-form-item label="MAC地址" prop="macAddress">
        <el-input v-model="formData.macAddress" placeholder="设备MAC地址" />
      </el-form-item>

      <el-form-item label="序列号" prop="serialNumber">
        <el-input v-model="formData.serialNumber" placeholder="设备序列号" />
      </el-form-item>
    </template>

    <el-form-item label="设备状态" prop="state">
      <el-select v-model="formData.state" placeholder="请选择设备状态">
        <el-option
          v-for="dict in deviceStateOptions"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
    </template>
  </el-form>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, reactive, onMounted } from 'vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { ProductApi } from '@/api/iot/product/product'

const props = defineProps({
  isBatchImport: { type: Boolean, default: false },
  initialData: { type: Object, default: () => ({}) },
  canEditNetworkInfo: { type: Boolean, default: false },
  submitLoading: { type: Boolean, default: false }
})

const emits = defineEmits(['submit', 'cancel'])

// 表单引用
const formRef = ref()

// 表单数据
const formData = reactive({
  // 批量导入字段
  namePrefix: 'device_',
  // 公共字段
  productId: undefined,
  productKey: '',
  deviceType: undefined,
  state: 0,
  // 单个导入字段
  deviceName: '',
  ipAddress: '',
  port: '',
  protocol: '',
  macAddress: '',
  serialNumber: ''
})

// 产品列表
const products = ref([])
// 设备类型选项
const deviceTypeOptions = getIntDictOptions(DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE)
// 设备状态选项
const deviceStateOptions = getIntDictOptions(DICT_TYPE.IOT_DEVICE_STATE)

// 表单验证规则
const rules = {
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  deviceName: [{ required: !props.isBatchImport, message: '设备名称不能为空', trigger: 'blur' }],
  namePrefix: [{ required: props.isBatchImport, message: '名称前缀不能为空', trigger: 'blur' }]
}

// 生命周期
onMounted(async () => {
  // 加载产品列表
  await loadProducts()
  // 填充初始数据
  Object.assign(formData, props.initialData)
})

// 加载产品列表
const loadProducts = async () => {
  try {
    const response = await ProductApi.getList({ pageSize: 1000 })
    products.value = response.rows || []
  } catch (error) {
    console.error('加载产品列表失败:', error)
  }
}

// 产品变更处理
const handleProductChange = (productId) => {
  const selectedProduct = products.value.find(p => p.id === productId)
  if (selectedProduct) {
    formData.productKey = selectedProduct.productKey
    // 如果有默认设备类型，自动填充
    if (selectedProduct.defaultDeviceType) {
      formData.deviceType = selectedProduct.defaultDeviceType
    }
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    emits('submit', { ...formData })
  } catch (error) {
    // 表单验证失败
  }
}

// 取消表单
const handleCancel = () => {
  emits('cancel')
}
</script>