<template>
  <el-drawer v-model="dialogVisible" title="协议解析器详情" size="60%" direction="rtl">
    <el-descriptions :column="2" border v-loading="loading">
      <el-descriptions-item label="解析器编码">
        {{ detailData.parserCode }}
      </el-descriptions-item>
      <el-descriptions-item label="解析器名称">
        {{ detailData.parserName }}
      </el-descriptions-item>
      <el-descriptions-item label="帧识别方式">
        <el-tag>{{
          getDictLabel(DICT_TYPE.IOT_FRAME_DETECTION_MODE, detailData.frameDetection)
        }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="是否启用">
        <el-tag :type="detailData.isActive ? 'success' : 'danger'">
          {{ detailData.isActive ? '启用' : '禁用' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item
        label="包头HEX"
        v-if="
          detailData.frameDetection === 'header_trailer' ||
          detailData.frameDetection === 'header_length'
        "
      >
        {{ detailData.headerHex }}
      </el-descriptions-item>
      <el-descriptions-item
        label="包头长度"
        v-if="
          detailData.frameDetection === 'header_trailer' ||
          detailData.frameDetection === 'header_length'
        "
      >
        {{ detailData.headerLength }}
      </el-descriptions-item>
      <el-descriptions-item label="包尾HEX" v-if="detailData.frameDetection === 'header_trailer'">
        {{ detailData.trailerHex }}
      </el-descriptions-item>
      <el-descriptions-item
        label="长度字段偏移"
        v-if="detailData.frameDetection === 'header_length'"
      >
        {{ detailData.lengthFieldOffset }}
      </el-descriptions-item>
      <el-descriptions-item
        label="长度字段长度"
        v-if="detailData.frameDetection === 'header_length'"
      >
        {{ detailData.lengthFieldLength }}
      </el-descriptions-item>
      <el-descriptions-item
        label="字节序"
        v-if="
          detailData.frameDetection === 'header_trailer' ||
          detailData.frameDetection === 'header_length' ||
          detailData.frameDetection === 'fixed_length'
        "
      >
        {{ detailData.byteOrder === 'big' ? '大端 (big)' : '小端 (little)' }}
      </el-descriptions-item>
      <el-descriptions-item
        label="固定数据长度"
        v-if="detailData.frameDetection === 'fixed_length'"
      >
        {{ detailData.fixedDataLength }}
      </el-descriptions-item>
      <el-descriptions-item label="分隔符" v-if="detailData.frameDetection === 'delimiter'">
        {{ detailData.delimiter }}
      </el-descriptions-item>
      <el-descriptions-item label="JSON命令字段" v-if="detailData.frameDetection === 'json'">
        {{ detailData.jsonCommandField }}
      </el-descriptions-item>
      <el-descriptions-item label="JSON数据字段" v-if="detailData.frameDetection === 'json'">
        {{ detailData.jsonDataField }}
      </el-descriptions-item>
      <el-descriptions-item label="自定义解析器类名" v-if="detailData.frameDetection === 'custom'">
        {{ detailData.customParserClass }}
      </el-descriptions-item>
      <el-descriptions-item label="字段解析规则" :span="2">
        <Vue3Jsoneditor
          v-model="detailData.fieldSchema"
          height="300px"
          currentMode="code"
          :readOnly="true"
        />
      </el-descriptions-item>
      <el-descriptions-item label="命令码映射" :span="2">
        <Vue3Jsoneditor
          v-model="detailData.commandMapping"
          height="300px"
          currentMode="code"
          :readOnly="true"
        />
      </el-descriptions-item>
      <el-descriptions-item label="描述" :span="2">
        <Editor v-model="detailData.description" height="150px" :disabled="true" />
      </el-descriptions-item>
    </el-descriptions>
  </el-drawer>
</template>

<script setup lang="ts">
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { ProtocolParserApi, ProtocolParserVO } from '@/api/iot/protocolparser'
import Vue3Jsoneditor from 'v3-jsoneditor/src/Vue3Jsoneditor.vue'
import Editor from '@/components/Editor/src/Editor.vue'

defineOptions({ name: 'ProtocolParserDetail' })

const dialogVisible = ref(false)
const loading = ref(false)
const detailData = ref<ProtocolParserVO>({} as ProtocolParserVO)

const open = async (id: number) => {
  dialogVisible.value = true
  loading.value = true
  try {
    detailData.value = await ProtocolParserApi.getProtocolParser(id)
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
:deep(.jsoneditor-poweredBy) {
  display: none !important;
}
</style>
