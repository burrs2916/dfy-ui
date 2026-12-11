<template>
  <el-drawer
    v-model="dialogVisible"
    :title="dialogTitle"
    direction="rtl"
    size="780px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
      class="device-form"
    >
      <el-divider content-position="left">
        <Icon icon="ep:info-filled" class="mr-1" />
        基本信息
      </el-divider>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备唯一标识" prop="deviceKey">
            <el-input v-model="formData.deviceKey" placeholder="系统自动生成" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备ID" prop="deviceId">
            <el-input v-model="formData.deviceId" placeholder="边缘网关设备ID" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="原始设备ID" prop="originalDeviceId">
            <el-input v-model="formData.originalDeviceId" placeholder="分控器原始编号" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="父设备ID" prop="parentDeviceId">
            <el-input v-model="formData.parentDeviceId" placeholder="父设备ID" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备序列号" prop="serialNumber">
            <el-input v-model="formData.serialNumber" placeholder="边缘网关设备ID" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品编码" prop="productCode">
            <el-input v-model="formData.productCode" placeholder="产品编码" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="父产品编码" prop="parentProductCode">
            <el-input v-model="formData.parentProductCode" placeholder="父产品编码" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="边缘节点ID" prop="nodeId">
            <el-input v-model="formData.nodeId" placeholder="边缘节点ID" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="协议实例编码" prop="protocolInstanceCode">
        <el-input v-model="formData.protocolInstanceCode" placeholder="协议实例编码" disabled />
      </el-form-item>

      <el-divider content-position="left">
        <Icon icon="ep:connection" class="mr-1" />
        连接信息
      </el-divider>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备IP" prop="ip">
            <el-input v-model="formData.ip" placeholder="云端上报" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备MAC地址" prop="macAddress">
            <el-input v-model="formData.macAddress" placeholder="云端上报" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备状态" prop="state">
            <el-select v-model="formData.state" placeholder="设备状态" class="!w-full" disabled>
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.IOT_DEVICE_STATE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="连接ID" prop="connectionId">
            <el-input v-model="formData.connectionId" placeholder="连接ID" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="上线时间" prop="onlineTime">
            <el-input v-model="formData.onlineTime" placeholder="上线时间" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最后心跳" prop="lastHeartbeat">
            <el-input v-model="formData.lastHeartbeat" placeholder="最后心跳时间" disabled />
          </el-form-item>
        </el-col>
      </el-row>

      <el-divider content-position="left">
        <Icon icon="ep:edit" class="mr-1" />
        用户设置
      </el-divider>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="备注名称" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入备注名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备分组" prop="deviceGroupId">
            <el-select
              v-model="formData.deviceGroupId"
              placeholder="请选择设备分组"
              class="!w-full"
              clearable
            >
              <el-option
                v-for="group in deviceGroups"
                :key="group.id"
                :label="group.name"
                :value="group.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-divider content-position="left">
        <Icon icon="ep:location" class="mr-1" />
        位置信息
      </el-divider>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="纬度" prop="latitude">
            <el-input v-model="formData.latitude" placeholder="请输入纬度" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经度" prop="longitude">
            <el-input v-model="formData.longitude" placeholder="请输入经度" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="高度" prop="altitude">
            <el-input v-model="formData.altitude" placeholder="请输入高度" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="地区编码" prop="areaId">
            <el-input v-model="formData.areaId" placeholder="请输入地区编码" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="详细地址" prop="address">
        <el-input v-model="formData.address" placeholder="请输入详细地址" />
      </el-form-item>

      <el-divider content-position="left">
        <Icon icon="ep:setting" class="mr-1" />
        其他信息
      </el-divider>
      <el-form-item label="设备标签" prop="deviceTags">
        <el-input v-model="formData.deviceTags" placeholder="逗号分隔" />
      </el-form-item>
      <el-form-item label="设备配置" prop="config">
        <Vue3Jsoneditor v-model="formData.config" height="300px" currentMode="code" />
      </el-form-item>
      <el-form-item label="扩展数据" prop="extraData">
        <Vue3Jsoneditor v-model="formData.extraData" height="200px" currentMode="code" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div style="flex: auto">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm" :loading="formLoading">确 定</el-button>
      </div>
    </template>
  </el-drawer>
</template>
<script setup lang="ts">
import { DeviceApi, DeviceVO } from '@/api/iot/device/device'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { DeviceGroupApi, DeviceGroupVO } from '@/api/iot/device/group'
import { formatDate } from '@/utils/formatTime'
import Vue3Jsoneditor from 'v3-jsoneditor/src/Vue3Jsoneditor.vue'

defineOptions({ name: 'DeviceForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('编辑设备')
const formLoading = ref(false)
const deviceGroups = ref<DeviceGroupVO[]>([])
const formData = ref({
  id: undefined,
  deviceKey: undefined,
  deviceId: undefined,
  originalDeviceId: undefined,
  parentDeviceId: undefined,
  serialNumber: undefined,
  nickname: undefined,
  deviceGroupId: undefined,
  productCode: undefined,
  parentProductCode: undefined,
  nodeId: undefined,
  protocolInstanceCode: undefined,
  connectionId: undefined,
  state: undefined,
  onlineTime: undefined,
  offlineTime: undefined,
  lastHeartbeat: undefined,
  ip: undefined,
  macAddress: undefined,
  latitude: undefined,
  longitude: undefined,
  altitude: undefined,
  areaId: undefined,
  address: undefined,
  deviceTags: undefined,
  config: undefined,
  extraData: undefined
})
const formRules = reactive({
  deviceKey: [{ required: true, message: '设备唯一标识不能为空', trigger: 'blur' }],
  productCode: [{ required: true, message: '产品编码不能为空', trigger: 'blur' }],
  nodeId: [{ required: true, message: '边缘节点ID不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  resetForm()
  deviceGroups.value = await DeviceGroupApi.getSimpleDeviceGroupList()
  if (id) {
    formLoading.value = true
    try {
      const data = await DeviceApi.getDevice(id)
      if (data.onlineTime) {
        data.onlineTime = formatDate(data.onlineTime)
      }
      if (data.offlineTime) {
        data.offlineTime = formatDate(data.offlineTime)
      }
      if (data.lastHeartbeat) {
        data.lastHeartbeat = formatDate(data.lastHeartbeat)
      }
      formData.value = data
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DeviceVO
    await DeviceApi.updateDevice(data)
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    deviceKey: undefined,
    deviceId: undefined,
    originalDeviceId: undefined,
    parentDeviceId: undefined,
    serialNumber: undefined,
    nickname: undefined,
    deviceGroupId: undefined,
    productCode: undefined,
    parentProductCode: undefined,
    nodeId: undefined,
    protocolInstanceCode: undefined,
    connectionId: undefined,
    state: undefined,
    onlineTime: undefined,
    offlineTime: undefined,
    lastHeartbeat: undefined,
    ip: undefined,
    macAddress: undefined,
    latitude: undefined,
    longitude: undefined,
    altitude: undefined,
    areaId: undefined,
    address: undefined,
    deviceTags: undefined,
    config: undefined,
    extraData: undefined
  }
  formRef.value?.resetFields()
}
</script>

<style scoped>
.device-form {
  padding: 0 20px;
}

:deep(.el-divider__text) {
  display: flex;
  align-items: center;
  font-weight: 500;
  color: #303133;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input.is-disabled .el-input__inner) {
  color: #909399;
  background-color: #f5f7fa;
}

:deep(.jsoneditor-poweredBy) {
  display: none;
}
</style>
