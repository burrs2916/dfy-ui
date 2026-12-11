<template>
  <div class="parser-tester">
    <el-card header="协议解析器测试工具">
      <el-form :model="testData" label-width="120px">
        <el-form-item label="选择解析器">
          <el-select v-model="testData.parserCode" placeholder="请选择解析器">
            <el-option
              v-for="parser in parserList"
              :key="parser.id"
              :label="parser.parserName"
              :value="parser.parserCode"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="测试数据(HEX)">
          <el-input
            v-model="testData.hexData"
            type="textarea"
            :rows="4"
            placeholder="请输入HEX格式数据，如: FFFF0001..."
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="parseData" :loading="parsing">
            解析数据
          </el-button>
          <el-button @click="clearData">清空</el-button>
        </el-form-item>
      </el-form>

      <el-divider>解析结果</el-divider>

      <div v-if="parsedResult" class="result-container">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="解析器">
            {{ currentParser?.parserName }}
          </el-descriptions-item>
          <el-descriptions-item label="帧识别方式">
            {{ currentParser?.frameDetection }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>字段解析</el-divider>

        <el-table :data="parsedResult.fields" border>
          <el-table-column prop="name" label="字段名" />
          <el-table-column prop="value" label="值" />
          <el-table-column prop="type" label="类型" />
        </el-table>

        <el-divider>命令码</el-divider>

        <el-descriptions v-if="parsedResult.command" :column="2" border>
          <el-descriptions-item label="命令码">
            {{ parsedResult.command.code }}
          </el-descriptions-item>
          <el-descriptions-item label="命令名称">
            {{ parsedResult.command.name }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <el-empty v-else description="请输入测试数据并点击解析" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ProtocolParserApi } from '@/api/iot/protocolparser'

interface ParserInfo {
  id: number
  parserCode: string
  parserName: string
  frameDetection: string
  headerHex: string
  trailerHex: string
  fieldSchema: string
  commandMapping: string
}

interface ParsedField {
  name: string
  value: any
  type: string
}

interface ParsedResult {
  fields: ParsedField[]
  command?: {
    code: string
    name: string
  }
}

const testData = ref({
  parserCode: '',
  hexData: ''
})

const parserList = ref<ParserInfo[]>([])
const currentParser = ref<ParserInfo | null>(null)
const parsedResult = ref<ParsedResult | null>(null)
const parsing = ref(false)

onMounted(() => {
  loadParserList()
})

const loadParserList = async () => {
  try {
    const { list } = await ProtocolParserApi.getProtocolParserPage({ pageNo: 1, pageSize: 100 })
    parserList.value = list || []
  } catch (error) {
    ElMessage.error('加载解析器列表失败')
  }
}

const parseData = async () => {
  if (!testData.value.parserCode || !testData.value.hexData) {
    ElMessage.warning('请选择解析器并输入测试数据')
    return
  }

  parsing.value = true
  try {
    ElMessage.info('解析功能待后端实现')
  } catch (error) {
    ElMessage.error('解析失败: ' + error)
  } finally {
    parsing.value = false
  }
}

const clearData = () => {
  testData.value.hexData = ''
  parsedResult.value = null
}
</script>

<style scoped>
.parser-tester {
  padding: 20px;
}

.result-container {
  margin-top: 20px;
}
</style>
