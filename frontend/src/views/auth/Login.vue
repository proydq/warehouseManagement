<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h2 class="login-title">仓储管理系统</h2>
        <p class="login-subtitle">Warehouse Management System</p>
      </div>
      
      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="密码登录" name="password">
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            class="login-form"
            @keyup.enter="handlePasswordLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="passwordForm.username"
                placeholder="请输入用户名"
                size="large"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="passwordForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                :prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>
            
            <el-form-item>
              <div class="login-options">
                <el-checkbox v-model="passwordForm.remember">记住我</el-checkbox>
                <el-link type="primary">忘记密码？</el-link>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                :loading="loading"
                @click="handlePasswordLogin"
                class="login-btn"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="短信登录" name="sms">
          <el-form
            ref="smsFormRef"
            :model="smsForm"
            :rules="smsRules"
            class="login-form"
            @keyup.enter="handleSmsLogin"
          >
            <el-form-item prop="phone">
              <el-input
                v-model="smsForm.phone"
                placeholder="请输入手机号"
                size="large"
                :prefix-icon="Phone"
                clearable
              />
            </el-form-item>
            
            <el-form-item prop="code">
              <div class="sms-input-group">
                <el-input
                  v-model="smsForm.code"
                  placeholder="请输入验证码"
                  size="large"
                  :prefix-icon="Message"
                  clearable
                />
                <el-button
                  :disabled="countdown > 0"
                  @click="sendSmsCodeHandler"
                  class="sms-btn"
                >
                  {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                :loading="loading"
                @click="handleSmsLogin"
                class="login-btn"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      
      <div class="third-party-login">
        <el-divider>第三方登录</el-divider>
        <div class="third-party-buttons">
          <el-button circle :icon="Platform" />
          <el-button circle :icon="ChatLineRound" />
          <el-button circle :icon="Coordinate" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/store'
import { sendSmsCode } from '@/api/auth'
import {
  User,
  Lock,
  Phone,
  Message,
  Platform,
  ChatLineRound,
  Coordinate
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('password')
const loading = ref(false)
const countdown = ref(0)

// 密码登录表单
const passwordFormRef = ref<FormInstance>()
const passwordForm = reactive({
  username: 'admin',
  password: '123456',
  remember: false
})

const passwordRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 短信登录表单
const smsFormRef = ref<FormInstance>()
const smsForm = reactive({
  phone: '',
  code: ''
})

const smsRules: FormRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ]
}

// 密码登录
const handlePasswordLogin = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    loading.value = true
    
    // 调用登录API
    await userStore.loginByPassword({
      username: passwordForm.username,
      password: passwordForm.password,
      remember: passwordForm.remember
    })
    
    // 登录成功后跳转
    console.log('准备跳转到dashboard...')
    await router.push('/dashboard')
    console.log('路由跳转完成')
    
    // 如果路由跳转没有生效，尝试强制刷新
    setTimeout(() => {
      if (window.location.pathname === '/login') {
        console.log('路由跳转似乎没有生效，尝试强制跳转')
        window.location.href = '/dashboard'
      }
    }, 100)
  } catch (error) {
    console.error('登录失败:', error)
    // 登录失败的错误信息已经在store中处理
  } finally {
    loading.value = false
  }
}

// 短信登录
const handleSmsLogin = async () => {
  if (!smsFormRef.value) return
  
  try {
    await smsFormRef.value.validate()
    loading.value = true
    
    // 调用短信登录API
    await userStore.loginBySms({
      phone: smsForm.phone,
      code: smsForm.code
    })
    
    // 登录成功后跳转
    router.push('/dashboard')
  } catch (error) {
    console.error('短信登录失败:', error)
  } finally {
    loading.value = false
  }
}

// 发送验证码
const sendSmsCodeHandler = async () => {
  if (!smsForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(smsForm.phone)) {
    ElMessage.error('请输入正确的手机号')
    return
  }
  
  try {
    // 调用发送验证码API
    await sendSmsCode({
      phone: smsForm.phone,
      type: 'login'
    })
    
    ElMessage.success('验证码已发送，请注意查收')
    countdown.value = 60
    
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    ElMessage.error('验证码发送失败，请稍后重试')
  }
}
</script>

<style scoped lang="scss">
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: $spacing-lg;
}

.login-card {
  width: 450px;
  background: $bg-white;
  border-radius: 8px;
  box-shadow: $box-shadow-light;
  padding: $spacing-xl;
  
  .login-header {
    text-align: center;
    margin-bottom: $spacing-xl;
    
    .login-title {
      font-size: 28px;
      font-weight: 500;
      color: $text-primary;
      margin-bottom: $spacing-sm;
    }
    
    .login-subtitle {
      color: $text-secondary;
      font-size: $font-size-base;
    }
  }
  
  .login-tabs {
    :deep(.el-tabs__header) {
      margin: 0 0 $spacing-lg 0;
    }
    
    :deep(.el-tabs__nav-wrap::after) {
      display: none;
    }
    
    :deep(.el-tabs__item) {
      font-size: $font-size-md;
      font-weight: 500;
    }
  }
  
  .login-form {
    .login-options {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }
    
    .login-btn {
      width: 100%;
      height: 44px;
      font-size: $font-size-md;
    }
    
    .sms-input-group {
      display: flex;
      gap: $spacing-sm;
      
      .el-input {
        flex: 1;
      }
      
      .sms-btn {
        width: 120px;
        height: 40px;
      }
    }
  }
  
  .third-party-login {
    margin-top: $spacing-xl;
    
    .third-party-buttons {
      display: flex;
      justify-content: center;
      gap: $spacing-md;
      margin-top: $spacing-md;
      
      .el-button {
        width: 40px;
        height: 40px;
        
        &:hover {
          transform: scale(1.1);
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .login-container {
    padding: $spacing-md;
  }
  
  .login-card {
    width: 100%;
    max-width: 400px;
    padding: $spacing-lg;
  }
}
</style>