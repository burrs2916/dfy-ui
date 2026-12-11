<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { IoTIconJson, IoTIconTabs } from './iot-data'

defineOptions({ name: 'IoTIconSelect' })

const props = defineProps({
  modelValue: propTypes.string.def(''),
  clearable: propTypes.bool.def(true)
})

const emit = defineEmits(['update:modelValue'])

const currentActiveType = ref('mdi:')
const searchKey = ref('')
const dialogVisible = ref(false)
const pageSize = 72
const currentPage = ref(1)

const selectedIcon = computed(() => props.modelValue)

const allIconList = computed(() => {
  const result: { prefix: string; icon: string }[] = []
  for (const [prefix, data] of Object.entries(IoTIconJson)) {
    data.icons.forEach((icon: string) => {
      result.push({ prefix, icon })
    })
  }
  return result
})

const iconList = computed(() => {
  if (searchKey.value) {
    return allIconList.value.filter((item) =>
      item.icon.toLowerCase().includes(searchKey.value.toLowerCase())
    )
  }
  const icons = IoTIconJson[currentActiveType.value]?.icons || []
  return icons.map((icon: string) => ({ prefix: currentActiveType.value, icon }))
})

const pageList = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return iconList.value.slice(start, end)
})

const total = computed(() => iconList.value.length)

const iconItemStyle = (item: { prefix: string; icon: string }) => {
  const fullIcon = item.prefix + item.icon
  return {
    borderColor:
      selectedIcon.value === fullIcon ? 'var(--el-color-primary)' : 'var(--el-border-color)',
    backgroundColor: selectedIcon.value === fullIcon ? 'var(--el-color-primary-light-9)' : ''
  }
}

const handleClick = () => {
  currentPage.value = 1
}

const onChangeIcon = (item: { prefix: string; icon: string }) => {
  const iconValue = item.prefix + item.icon
  emit('update:modelValue', iconValue)
  dialogVisible.value = false
}

const handleClear = () => {
  emit('update:modelValue', '')
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const openDialog = () => {
  dialogVisible.value = true
  if (props.modelValue && props.modelValue.includes(':')) {
    const [prefix] = props.modelValue.split(':')
    if (IoTIconTabs.some((tab) => tab.name === prefix + ':')) {
      currentActiveType.value = prefix + ':'
    }
  }
}

watch(searchKey, () => {
  currentPage.value = 1
})
</script>

<template>
  <div class="iot-icon-select">
    <el-input
      :model-value="modelValue"
      :placeholder="'点击选择物联网图标'"
      readonly
      @click="openDialog"
    >
      <template #prefix>
        <Icon v-if="modelValue" :icon="modelValue" :size="18" />
        <Icon v-else icon="ep:menu" :size="18" />
      </template>
      <template #suffix>
        <Icon
          v-if="clearable && modelValue"
          class="cursor-pointer hover:text-red-500"
          icon="ep:close"
          :size="16"
          @click.stop="handleClear"
        />
        <Icon
          v-else
          class="cursor-pointer hover:text-primary transition-colors"
          icon="ep:arrow-down"
          :size="16"
          @click.stop="openDialog"
        />
      </template>
    </el-input>

    <el-dialog
      v-model="dialogVisible"
      :title="'选择物联网图标'"
      append-to-body
      class="iot-icon-dialog"
      draggable
      top="50px"
      width="800px"
    >
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-4">
          <el-input v-model="searchKey" :placeholder="'搜索图标...'" clearable class="w-60">
            <template #prefix>
              <Icon icon="ep:search" />
            </template>
          </el-input>
          <div class="flex-1">
            <el-tag v-if="modelValue" type="success"> 已选: {{ modelValue }} </el-tag>
          </div>
        </div>

        <ElTabs v-model="currentActiveType" @tab-click="handleClick">
          <ElTabPane v-for="tab in IoTIconTabs" :key="tab.name" :label="tab.label" :name="tab.name">
            <template #label>
              <span class="flex items-center gap-1">
                <Icon :icon="tab.name + (IoTIconJson[tab.name]?.icons[0] || '')" :size="16" />
                {{ tab.label }}
                <span v-if="!searchKey" class="text-xs text-gray-400">
                  ({{ IoTIconJson[tab.name]?.icons.length || 0 }})
                </span>
              </span>
            </template>
            <div v-if="searchKey" class="mb-2 text-sm text-gray-500">
              搜索结果: 共 {{ total }} 个图标
            </div>
            <ElScrollbar height="320px">
              <ul class="ml-2 flex flex-wrap gap-2">
                <li
                  v-for="item in pageList"
                  :key="item.prefix + item.icon"
                  :style="iconItemStyle(item)"
                  :class="[
                    'icon-item',
                    'flex',
                    'flex-col',
                    'cursor-pointer',
                    'items-center',
                    'justify-center',
                    'border',
                    'border-solid',
                    'rounded-lg',
                    'p-2',
                    'hover:border-primary',
                    'transition-all',
                    searchKey ? 'with-source' : ''
                  ]"
                  @click="onChangeIcon(item)"
                >
                  <Icon :icon="item.prefix + item.icon" :size="28" />
                  <span
                    v-if="searchKey"
                    class="text-xs text-gray-400 mt-1 truncate w-full text-center"
                  >
                    {{ IoTIconJson[item.prefix]?.name || item.prefix }}
                  </span>
                </li>
              </ul>
            </ElScrollbar>
          </ElTabPane>
        </ElTabs>

        <div class="flex justify-center">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            background
            layout="prev, pager, next"
            small
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.iot-icon-select {
  :deep(.el-input__wrapper) {
    cursor: pointer;
  }
}

.iot-icon-dialog {
  .icon-item {
    width: 48px;
    height: 48px;

    &.with-source {
      width: 80px;
      height: 60px;
    }

    &:hover {
      border-color: var(--el-color-primary);
      background-color: var(--el-color-primary-light-9);
    }
  }
}
</style>
