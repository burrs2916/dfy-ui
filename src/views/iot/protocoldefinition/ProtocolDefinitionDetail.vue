<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="协议名称">{{ formData.name }}</el-descriptions-item>
      <el-descriptions-item label="协议代码">{{ formData.code }}</el-descriptions-item>
      <el-descriptions-item label="协议分类">{{ formData.categoryCode }}</el-descriptions-item>
      <el-descriptions-item label="是否启用">{{ formData.enabled ? '是' : '否' }}</el-descriptions-item>
      <el-descriptions-item label="是否对前端展示">{{ formData.visible ? '是' : '否' }}</el-descriptions-item>
      <el-descriptions-item label="是否允许配置参数">{{ formData.configurable ? '是' : '否' }}</el-descriptions-item>
      <el-descriptions-item label="默认监听端口">{{ formData.defaultPort }}</el-descriptions-item>
      <el-descriptions-item label="传输类型">
        <dict-tag :type="DICT_TYPE.IOT_TRANSPORT_TYPE" :value="formData.transportType" />
      </el-descriptions-item>
      <el-descriptions-item label="默认配置" :span="2">{{ formData.defaultConfig }}</el-descriptions-item>
      <el-descriptions-item label="协议描述" :span="2">{{ formData.description }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ formData.createTime ? formatDate(formData.createTime) : '' }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProtocolDefinitionApi, ProtocolDefinitionVO } from '@/api/iot/protocoldefinition'
import { formatDate } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'

/** 协议定义详情 */
defineOptions({ name: 'ProtocolDefinitionDetail' })

const { t } = useI18n() // 国际化

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formData = ref<ProtocolDefinitionVO>({} as ProtocolDefinitionVO) // 详情数据

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.detail')
  await getDetail(id)
}

/** 获取详情 */
const getDetail = async (id: number) => {
  formLoading.value = true
  try {
    formData.value = await ProtocolDefinitionApi.getProtocolDefinition(id)
  } finally {
    formLoading.value = false
  }
}

// 暴露方法
defineExpose({ open })
</script>