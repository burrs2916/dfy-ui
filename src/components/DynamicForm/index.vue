<template>
  <div class="dynamic-form">
    <el-form label-width="120px">
      <template v-for="(field, key) in schema" :key="key">
        <el-form-item :label="field.label || key">
          <!-- 文本输入框 -->
          <el-input 
            v-if="field.type === 'string'" 
            v-model="formData[key]" 
            :placeholder="field.placeholder || '请输入'" 
          />

          <!-- 数字输入框 -->
          <el-input-number
            v-else-if="field.type === 'number'"
            v-model="formData[key]"
            :min="field.min"
            :max="field.max"
            style="width: 100%"
          />

          <!-- 布尔类型 -->
          <el-switch
            v-else-if="field.type === 'boolean'"
            v-model="formData[key]"
          />

          <!-- 枚举选择 -->
          <el-select
            v-else-if="field.type === 'enum'"
            v-model="formData[key]"
            :placeholder="field.placeholder || '请选择'"
            style="width: 100%"
          >
            <el-option
              v-for="option in field.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>

          <!-- 默认输入框 -->
          <el-input v-else v-model="formData[key]" :placeholder="field.placeholder || '请输入'" />
        </el-form-item>
      </template>
    </el-form>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue'

const props = defineProps({
  schema: {
    type: Object,
    required: true
  },
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emits = defineEmits(['update:modelValue', 'submit'])

// 内部表单数据
const formData = ref({...props.modelValue})

// 监听外部数据变化
watch(() => props.modelValue, (newVal) => {
  formData.value = {...newVal}
}, { deep: true })

// 监听内部数据变化并触发更新
watch(() => formData.value, (newVal) => {
  emits('update:modelValue', {...newVal})
}, { deep: true })
</script>