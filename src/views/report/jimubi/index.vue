<template>

  <ContentWrap :bodyStyle="{ padding: '0px' }" class="!mb-0">
    <IFrame :src="src" style="height: 800px;"   @load="handleIframeLoad"/>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { getRefreshToken } from '@/utils/auth'
import { onMounted, ref } from 'vue'

defineOptions({ name: 'JimuBI' })

// 使用 getRefreshToken() 方法，而不使用 getAccessToken() 方法的原因：积木报表无法方便的刷新访问令牌
const src = ref(import.meta.env.VITE_BASE_URL + '/drag/list?token=' + getRefreshToken())


// iframe加载完成后执行
const handleIframeLoad = () => {
  console.log('iframe加载完成')
  // 在这里添加你需要执行的代码
  // 例如：修改iframe内容、与iframe通信等
}

// 组件挂载完成后执行
onMounted(() => {
  console.log('组件挂载完成')
  // 这里也可以添加一些初始化代码
})
</script>
