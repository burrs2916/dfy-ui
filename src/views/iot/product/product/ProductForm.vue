<template>
  <el-drawer
    v-model="dialogVisible"
    :title="dialogTitle"
    direction="rtl"
    size="55%"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
      class="product-form"
    >
      <div class="form-section">
        <div class="section-title">
          <Icon icon="ep:document" class="mr-2" />
          <span>基本信息</span>
        </div>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="产品标识" prop="productKey">
              <el-input v-model="formData.productKey" placeholder="系统自动生成" disabled>
                <template #append v-if="formType === 'create'">
                  <el-button @click="generateProductKey">重新生成</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品名称" prop="name">
              <el-input v-model="formData.name" placeholder="请输入产品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="厂商名称" prop="companyName">
              <el-input v-model="formData.companyName" placeholder="请输入厂商名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品编码" prop="productCode">
              <el-input-number
                v-model="formData.productCode"
                placeholder="请输入产品编码"
                :min="0"
                :max="65535"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品分类" prop="categoryId">
              <el-tree-select
                v-model="formData.categoryId"
                :data="categoryTreeData"
                :props="defaultProps"
                :render-after-expand="false"
                placeholder="请选择产品分类"
                check-strictly
                clearable
                default-expand-all
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品标签" prop="productTags">
              <el-input v-model="formData.productTags" placeholder="多个标签用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <div class="section-title">
          <Icon icon="ep:connection" class="mr-2" />
          <span>连接配置</span>
        </div>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="协议类型" prop="protocolType">
              <el-select
                v-model="formData.protocolType"
                placeholder="请选择协议类型"
                :disabled="formType === 'update'"
              >
                <el-option
                  v-for="dict in getIntDictOptions(DICT_TYPE.IOT_PROTOCOL_TYPE)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="协议实例" prop="instanceCode">
              <el-select
                v-model="formData.instanceCode"
                placeholder="请选择协议实例"
                clearable
                filterable
              >
                <el-option
                  v-for="item in protocolInstanceList"
                  :key="item.instanceCode"
                  :label="`${item.instanceName} (${item.instanceCode})`"
                  :value="item.instanceCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="设备类型" prop="deviceType">
              <el-radio-group
                v-model="formData.deviceType"
                :disabled="formType === 'update'"
                class="device-type-group"
              >
                <el-radio
                  v-for="dict in getIntDictOptions(DICT_TYPE.IOT_PRODUCT_DEVICE_TYPE)"
                  :key="dict.value"
                  :label="dict.value"
                  class="device-type-radio"
                >
                  {{ dict.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <div class="section-title">
          <Icon icon="ep:picture" class="mr-2" />
          <span>产品图片</span>
        </div>
        <el-row :gutter="24">
          <el-col :span="12">
            <div class="upload-card">
              <div class="upload-header">
                <span class="upload-title">产品图标</span>
                <span class="upload-tip">建议尺寸: 120x120px，支持 PNG/SVG</span>
              </div>
              <el-form-item prop="icon" class="upload-form-item">
                <UploadImg
                  v-model="formData.icon"
                  height="100px"
                  width="100px"
                  :maxWidth="120"
                  :maxHeight="120"
                  :compress="true"
                  :fileType="['image/png', 'image/svg+xml']"
                  :uploadApi="ProductApi.uploadProductImage"
                />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="upload-card">
              <div class="upload-header">
                <span class="upload-title">产品图片</span>
                <span class="upload-tip">建议尺寸: 200x200px，支持多种格式</span>
              </div>
              <el-form-item prop="picUrl" class="upload-form-item">
                <UploadImg
                  v-model="formData.picUrl"
                  height="140px"
                  width="140px"
                  :compress="false"
                  :fileType="[
                    'image/jpeg',
                    'image/png',
                    'image/gif',
                    'image/svg+xml',
                    'image/webp',
                    'image/bmp'
                  ]"
                  :uploadApi="ProductApi.uploadProductImage"
                />
              </el-form-item>
            </div>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <div class="section-title">
          <Icon icon="ep:edit-pen" class="mr-2" />
          <span>产品描述</span>
        </div>
        <el-form-item prop="description" class="description-item">
          <el-input
            type="textarea"
            v-model="formData.description"
            placeholder="请输入产品描述信息..."
            :rows="4"
            resize="none"
          />
        </el-form-item>
      </div>

      <!-- P1-4 增强：报警传感器专属配置（0x0614 协议 — 喷洒位置/风向/水幕/延时） -->
      <div class="form-section" v-if="showAlarmSensorConfig">
        <div class="section-title">
          <Icon icon="ep:warning" class="mr-2" />
          <span>报警传感器配置</span>
          <el-tag size="small" type="info" effect="plain" class="ml-2">0x0614 协议</el-tag>
        </div>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="喷洒位置" prop="alarmSensorConfig.sprayPosition">
              <el-select
                v-model="formData.alarmSensorConfig.sprayPosition"
                placeholder="请选择喷洒位置"
                clearable
              >
                <el-option label="前喷" :value="1" />
                <el-option label="后喷" :value="2" />
                <el-option label="前后喷" :value="3" />
                <el-option label="无" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="风向跟随" prop="alarmSensorConfig.windFollow">
              <el-switch
                v-model="formData.alarmSensorConfig.windFollow"
                active-text="启用"
                inactive-text="关闭"
                inline-prompt
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="水幕联动" prop="alarmSensorConfig.waterCurtain">
              <el-switch
                v-model="formData.alarmSensorConfig.waterCurtain"
                active-text="启用"
                inactive-text="关闭"
                inline-prompt
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="延时关闭" prop="alarmSensorConfig.delaySeconds">
              <el-input-number
                v-model="formData.alarmSensorConfig.delaySeconds"
                :min="0"
                :max="3600"
                :step="5"
                placeholder="秒"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-alert
          type="info"
          :closable="false"
          show-icon
          class="mt-2"
        >
          <template #title>
            配置仅对 {{ formData.name || '该产品' }} 的报警传感器生效；触发后将通过分控器/集控器下发喷洒指令。
          </template>
        </el-alert>
      </div>
    </el-form>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm" :loading="formLoading">
          <Icon icon="ep:check" class="mr-1" />
          确 定
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ProductApi, ProductVO } from '@/api/iot/product/product'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { ProductCategoryApi, ProductCategoryVO } from '@/api/iot/product/category'
import { ProtocolInstanceApi, ProtocolInstanceVO } from '@/api/iot/protocolinstance'
import { UploadImg } from '@/components/UploadFile'
import { handleTree } from '@/utils/tree'

defineOptions({ name: 'IoTProductForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  name: undefined,
  companyName: undefined,
  productKey: '',
  productCode: undefined,
  categoryId: undefined,
  icon: undefined,
  picUrl: undefined,
  description: undefined,
  deviceType: undefined,
  protocolType: undefined,
  instanceCode: undefined,
  productTags: undefined,
  // P1-4 增强：报警传感器专属配置（0x0614 协议）
  // - sprayPosition: 喷洒位置 (0=无 / 1=前喷 / 2=后喷 / 3=前后喷)
  // - windFollow   : 是否根据风向选择喷洒方向
  // - waterCurtain : 是否联动水幕
  // - delaySeconds : 触发后延时关闭秒数
  alarmSensorConfig: {
    sprayPosition: undefined,
    windFollow: false,
    waterCurtain: false,
    delaySeconds: 30
  },
  status: 0
})
const formRules = reactive({
  productKey: [{ required: true, message: '产品标识不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '产品名称不能为空', trigger: 'blur' }],
  companyName: [{ required: true, message: '厂商名称不能为空', trigger: 'blur' }],
  productCode: [{ required: true, message: '产品编码不能为空', trigger: 'blur' }],
  categoryId: [{ required: true, message: '产品分类不能为空', trigger: 'change' }],
  deviceType: [{ required: true, message: '设备类型不能为空', trigger: 'change' }],
  protocolType: [{ required: true, message: '协议类型不能为空', trigger: 'change' }]
})
const formRef = ref()
const categoryList = ref<ProductCategoryVO[]>([])
const categoryTreeData = ref<any[]>([])
const protocolInstanceList = ref<ProtocolInstanceVO[]>([])

const defaultProps = {
  children: 'children',
  label: 'name',
  value: 'id'
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProductApi.getProduct(id)
    } finally {
      formLoading.value = false
    }
  } else {
    generateProductKey()
  }
  const categories = await ProductCategoryApi.getProductCategoryList({})
  categoryTreeData.value = handleTree(categories)

  const protocolInstances = await ProtocolInstanceApi.getProtocolInstanceList()
  protocolInstanceList.value = protocolInstances || []
}
defineExpose({ open, close: () => (dialogVisible.value = false) })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProductVO
    if (formType.value === 'create') {
      await ProductApi.createProduct(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductApi.updateProduct(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    name: undefined,
    companyName: undefined,
    productKey: '',
    productCode: undefined,
    categoryId: undefined,
    icon: undefined,
    picUrl: undefined,
    description: undefined,
    deviceType: undefined,
    protocolType: undefined,
    instanceCode: undefined,
    productTags: undefined,
    // P1-4 增强：报警传感器配置重置为默认值
    alarmSensorConfig: {
      sprayPosition: undefined,
      windFollow: false,
      waterCurtain: false,
      delaySeconds: 30
    },
    status: 0
  }
  formRef.value?.resetFields()
}

// P1-4 增强：仅当产品是报警传感器产品（productKey / productCode / name 含 -Alarm-）时显示专属配置
// 这里以"名称"+"产品码"双重判断，覆盖从云端拉历史数据时只有 productKey 的情况
const showAlarmSensorConfig = computed(() => {
  const name = formData.value.name || ''
  // 兼容：产品码 18024 / 18025 / 18026 / 18027 / 18030 / 18031 等都属于报警传感器
  const alarmCodes = [18024, 18025, 18026, 18027, 18028, 18029, 18030, 18031]
  const codeIsAlarm = alarmCodes.includes(formData.value.productCode as number)
  return name.includes('-Alarm-') || codeIsAlarm
})

const generateProductKey = () => {
  const prefix = 'PROD'
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  formData.value.productKey = `${prefix}_${timestamp}_${random}`
}

const handleClose = (done: () => void) => {
  dialogVisible.value = false
  done()
}
</script>

<style lang="scss" scoped>
.product-form {
  padding: 0 8px;
}

.form-section {
  margin-bottom: 24px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.upload-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.upload-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.upload-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
}

.upload-form-item {
  margin-bottom: 0 !important;
}

.device-type-group {
  width: 100%;
}

.device-type-radio {
  margin-right: 16px;
}

.description-item {
  margin-bottom: 0 !important;
}

:deep(.el-form-item) {
  margin-bottom: 16px;
}

:deep(.el-row) {
  width: 100%;
}

:deep(.el-col) {
  margin-bottom: 0;
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-group__append) {
  background-color: #409eff;
  border-color: #409eff;
  color: #fff;
}

:deep(.el-input-group__append .el-button) {
  color: #fff;
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
}

:deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-drawer__body) {
  padding: 20px;
}

:deep(.el-drawer__footer) {
  padding: 16px 20px;
  border-top: 1px solid #e4e7ed;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
