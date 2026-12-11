<script lang="ts" setup>
import { Icon } from '@/components/Icon'
import { propTypes } from '@/utils/propTypes'

defineOptions({ name: 'ProductIcon' })

const props = defineProps({
  icon: propTypes.string.def(''),
  size: propTypes.number.def(40),
  bgColor: propTypes.string.def('#3B82F6'),
  fontSize: propTypes.number.def(20)
})

const isIconName = computed(() => {
  if (!props.icon) return false
  return props.icon.includes(':') && !props.icon.startsWith('http')
})

const isUrl = computed(() => {
  if (!props.icon) return false
  return (
    props.icon.startsWith('http') || props.icon.startsWith('/') || props.icon.startsWith('data:')
  )
})

const firstLetter = computed(() => {
  if (!props.icon || isIconName.value || isUrl.value) return ''
  return props.icon.charAt(0).toUpperCase()
})
</script>

<template>
  <div v-if="icon" class="product-icon">
    <Icon
      v-if="isIconName"
      :icon="icon"
      :style="{ fontSize: `${size}px`, width: `${size}px`, height: `${size}px` }"
    />
    <el-image
      v-else-if="isUrl"
      :src="icon"
      :style="{ width: `${size}px`, height: `${size}px` }"
      fit="contain"
    />
    <div
      v-else
      class="default-icon"
      :style="{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: bgColor,
        fontSize: `${fontSize}px`
      }"
    >
      {{ firstLetter }}
    </div>
  </div>
  <div
    v-else
    class="default-icon"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: bgColor,
      fontSize: `${fontSize}px`
    }"
  >
    ?
  </div>
</template>

<style lang="scss" scoped>
.product-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.default-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: white;
  font-weight: bold;
}
</style>
