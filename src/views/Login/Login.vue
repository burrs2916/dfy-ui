<template>
  <div class="login-container">
    <div class="login-wrapper">
      <!-- 左侧装饰区域 -->
      <div class="login-left">
        <div class="login-left-content">
          <div class="logo-section">
            <!-- <img alt="Logo" class="logo-img" src="@/assets/imgs/logo.png" /> -->
            <h1 class="system-title" >{{ underlineToHump(appStore.getTitle) }}</h1>
          </div>
          
          <div class="welcome-section">
            <h2 class="welcome-title">{{ t('login.welcome') }}</h2>
            <!-- <p class="welcome-message">{{ t('login.message') }}</p> -->
          </div>
          
          <div class="illustration">
            <img alt="Login illustration" class="illustration-img" src="@/assets/svgs/login-box-bg.svg" />
          </div>
        </div>
      </div>
      
      <!-- 右侧登录表单区域 -->
      <div class="login-right">
        <div class="login-header">
          <div class="theme-locale-switch">
            <ThemeSwitch />
            <LocaleDropdown />
          </div>
        </div>
        
        <div class="login-form-container">
          <!-- 账号登录 -->
          <LoginForm class="form-card" />
          <!-- 手机登录 -->
          <MobileForm class="form-card" />
          <!-- 二维码登录 -->
          <QrCodeForm class="form-card" />
          <!-- 注册 -->
          <RegisterForm class="form-card" />
          <!-- 三方登录 -->
          <SSOLoginVue class="form-card" />
          <!-- 忘记密码 -->
          <ForgetPasswordForm class="form-card" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { underlineToHump } from '@/utils'

import { useDesign } from '@/hooks/web/useDesign'
import { useAppStore } from '@/store/modules/app'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'

import { LoginForm, MobileForm, QrCodeForm, RegisterForm, SSOLoginVue, ForgetPasswordForm } from './components'

defineOptions({ name: 'Login' })

const { t } = useI18n()
const appStore = useAppStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  padding: 10px;
}

.login-wrapper {
  display: flex;
  width: 100%;
  max-width: 1200px;
  height: 600px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #2a5298 0%, #4a86e8 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  position: relative;
  overflow: hidden;
}

.login-left::before {
  content: "";
  position: absolute;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  top: -100px;
  left: -100px;
}

.login-left::after {
  content: "";
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  bottom: -80px;
  right: -80px;
}

.login-left-content {
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 400px;
}

.logo-section {
  margin-bottom: 40px;
}

.logo-img {
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
  filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.5));
}

.system-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(45deg, #ffffff, #e0e0ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 1px;
  animation: titleGlow 2s ease-in-out infinite alternate;
}

@keyframes titleGlow {
  from {
    text-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
  }
  to {
    text-shadow: 0 0 15px rgba(255, 255, 255, 0.8), 0 0 25px rgba(224, 224, 255, 0.6);
  }
}

.welcome-section {
  margin-bottom: 40px;
}

.welcome-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 15px 0;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.welcome-message {
  font-size: 16px;
  opacity: 0.9;
  line-height: 1.6;
  margin: 0;
  color: #f0f0ff;
}

.illustration-img {
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 5px 15px rgba(0, 0, 0, 0.2));
}

.login-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 30px;
  background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
}

.login-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.theme-locale-switch {
  display: flex;
  gap: 15px;
}

.login-form-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-card {
  width: 100%;
  max-width: 400px;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(42, 82, 152, 0.1);
}

// 响应式设计
@media (max-width: 992px) {
  .login-wrapper {
    flex-direction: column;
    height: auto;
  }
  
  .login-left {
    padding: 30px 20px;
  }
  
  .login-right {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .login-container {
    padding: 10px;
  }
  
  .login-wrapper {
    border-radius: 15px;
  }
  
  .login-left-content {
    padding: 20px;
  }
  
  .welcome-title {
    font-size: 24px;
  }
  
  .system-title {
    font-size: 22px;
  }
}
</style>