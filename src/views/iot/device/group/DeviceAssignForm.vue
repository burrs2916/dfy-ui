<template>
  <Dialog :title="'批量添加设备到分组'" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="loading"
    >
      <el-form-item label="设备" prop="deviceIds">
        <el-select
          v-model="formData.deviceIds"
          multiple
          filterable
          placeholder="请选择设备"
          class="w-full"
        >
          <el-option
            v-for="device in deviceOptions"
            :key="device.id"
            :label="device.label"
            :value="device.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="目标分组" prop="groupId">
        <el-select v-model="formData.groupId" placeholder="请选择分组" clearable>
          <el-option
            v-for="group in groupOptions"
            :key="group.id"
            :label="group.name"
            :value="group.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="loading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DeviceApi } from '@/api/iot/device/device'
import { DeviceGroupApi } from '@/api/iot/device/group'
import { ProductApi } from '@/api/iot/product/product'

/** IoT 设备分组 - 批量添加设备到分组 */
defineOptions({ name: 'IoTDeviceGroupAssignForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗是否展示
const loading = ref(false) // 加载中
const formRef = ref() // 表单 Ref
const deviceOptions = ref<{ id: number; productCode: number; label: string }[]>([]) // 设备下拉
const groupOptions = ref<any[]>([]) // 分组下拉
const productList = ref<any[]>([]) // 产品列表（用于产品名映射）

/** 产品编码 -> 产品名 */
const getProductName = (productCode: number) => {
  const product = productList.value.find((p: any) => p.productCode === productCode)
  return product ? product.name : `编码${productCode}`
}

const formData = ref({
  deviceIds: [] as number[],
  groupId: undefined as number | undefined
})
const formRules = reactive({
  deviceIds: [{ required: true, message: '请选择设备', trigger: 'change' }],
  groupId: [{ required: true, message: '请选择目标分组', trigger: 'change' }]
})

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  resetForm()
  await loadOptions()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 加载设备与分组下拉 */
const loadOptions = async () => {
  loading.value = true
  try {
  const [deviceRes, groupRes, productRes] = await Promise.all([
    DeviceApi.getDevicePage({ pageNo: 1, pageSize: 100 }),
    DeviceGroupApi.getSimpleDeviceGroupList(),
    ProductApi.getSimpleProductList()
  ])
  productList.value = productRes || []
  deviceOptions.value = (deviceRes.list || []).map((d: any) => ({
    id: d.id,
    productCode: d.productCode,
    // 优先级：备注名称 > 产品名 > 编号；至少有「产品名 · 编号」可辨识
    label: [d.nickname, getProductName(d.productCode), d.deviceId]
      .filter(Boolean)
      .join(' · ')
  }))
  groupOptions.value = groupRes || []
  } finally {
    loading.value = false
  }
}

/** 提交表单 */
const emit = defineEmits(['success']) // 操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  loading.value = true
  try {
    await DeviceApi.updateDeviceGroup({
      ids: formData.value.deviceIds,
      groupId: formData.value.groupId!
    })
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    loading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    deviceIds: [],
    groupId: undefined
  }
  formRef.value?.resetFields()
}
</script>
