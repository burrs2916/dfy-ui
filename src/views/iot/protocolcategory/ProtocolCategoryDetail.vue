<template>
  <el-dialog
    v-model="dialogVisible"
    title="协议分类详情"
    width="600px"
    destroy-on-close
    :before-close="closeDialog"
  >
    <el-descriptions :column="1" border>
      <el-descriptions-item label="编号">{{ detailData.id }}</el-descriptions-item>
      <el-descriptions-item label="分类标识">{{ detailData.code }}</el-descriptions-item>
      <el-descriptions-item label="分类名称">{{ detailData.name }}</el-descriptions-item>
      <el-descriptions-item label="是否可见">
        <el-tag :type="detailData.visible ? 'success' : 'info'">
          {{ detailData.visible ? '是' : '否' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="显示顺序">{{ detailData.sort }}</el-descriptions-item>
      <el-descriptions-item label="分类描述">{{ detailData.description }}</el-descriptions-item>
      <el-descriptions-item label="备注">{{ detailData.remark }}</el-descriptions-item>
      <el-descriptions-item label="扩展字段">{{ detailData.ext }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ formatDateTime(detailData.createTime) }}
      </el-descriptions-item>
      <el-descriptions-item label="更新时间">
        {{ formatDateTime(detailData.updateTime) }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button type="primary" @click="closeDialog">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ProtocolCategoryApi, ProtocolCategoryVO } from '@/api/iot/protocolcategory'
import { formatDate } from '@/utils/formatTime'

// 日期时间格式化函数，处理可能为undefined的情况
const formatDateTime = (date: string | undefined) => {
  if (!date) return ''
  return formatDate(new Date(date))
}

const dialogVisible = ref(false)
const detailData = ref<ProtocolCategoryVO>({
  id: 0,
  code: '',
  name: '',
  description: '',
  remark: '',
  sort: 0,
  visible: true,
  ext: '',
  createTime: '',
  updateTime: ''
})

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  // 获取详情
  detailData.value = await ProtocolCategoryApi.getProtocolCategory(id)
}

/** 关闭弹窗 */
const closeDialog = () => {
  dialogVisible.value = false
}

defineExpose({ open })
</script>