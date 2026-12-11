<template>
  <div class="change-avatar">
    <CropperAvatar
      ref="cropperRef"
      :btnProps="{ preIcon: 'ant-design:cloud-upload-outlined' }"
      :showBtn="false"
      :value="img"
      width="120px"
      @change="handelUpload"
    />
  </div>
</template>
<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { updateUserProfile } from '@/api/system/user/profile'
import { CropperAvatar } from '@/components/Cropper'
import { useUserStore } from '@/store/modules/user'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import { UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'
import { ElMessage } from 'element-plus'
import { getInfo } from '@/api/login'

// TODO @：合并到 ProfileUser 组件中，更简洁一点
defineOptions({ name: 'UserAvatar' })

defineProps({
  img: propTypes.string.def('')
})

const userStore = useUserStore()

const cropperRef = ref()
const loading = ref(false)

const handelUpload = async ({ data }) => {
  try {
    loading.value = true
    console.log('Starting avatar upload...')
    
    // 1. 上传文件
    const { httpRequest } = useUpload()
    const response = await httpRequest({
      file: data,
      filename: 'avatar.png',
    } as UploadRequestOptions) as unknown as { data: string }
    
    console.log('Upload response:', response)
    const avatar = response.data
    
    // 2. 更新用户资料
    console.log('Updating user profile with avatar:', avatar)
    await updateUserProfile({ avatar })
    
    // 3. 强制刷新用户信息，确保获取最新的头像 URL
    console.log('Refreshing user info to get latest avatar URL')
    const userInfo = await getInfo()
    console.log('Refreshed user info:', userInfo)
    
    // 4. 更新前端状态，使用从后端获取的最新头像 URL
    console.log('Updating user store with latest avatar:', userInfo.user.avatar)
    await userStore.setUserAvatarAction(userInfo.user.avatar)
    
    // 5. 关闭弹窗
    cropperRef.value.close()
    
    // 6. 显示成功消息
    ElMessage.success('头像更新成功')
    
    // 7. 强制刷新页面组件，确保头像显示更新
    window.location.reload()
  } catch (error) {
    console.error('Avatar upload failed:', error)
    ElMessage.error('头像上传失败，请稍后重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.change-avatar {
  img {
    display: block;
    margin-bottom: 15px;
    border-radius: 50%;
  }
}
</style>
