<template>
  <div class="profile-container">
    <!-- 个人信息卡片 -->
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <span>个人信息</span>
          <el-button type="primary" @click="editMode = !editMode">
            {{ editMode ? '取消编辑' : '编辑资料' }}
          </el-button>
        </div>
      </template>
      
      <div class="profile-content">
        <!-- 头像区域 -->
        <div class="avatar-section">
          <el-avatar :size="100" :src="userInfo.avatar" />
          <div class="avatar-actions" v-if="editMode">
            <el-button type="primary" size="small" @click="uploadAvatar">
              更换头像
            </el-button>
          </div>
        </div>
        
        <!-- 基本信息 -->
        <div class="info-section">
          <el-form
            ref="profileFormRef"
            :model="userInfo"
            :rules="profileRules"
            label-width="100px"
            :disabled="!editMode"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="用户名" prop="username">
                  <el-input v-model="userInfo.username" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="昵称" prop="nickname">
                  <el-input v-model="userInfo.nickname" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="userInfo.email" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="userInfo.phone" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="性别" prop="gender">
                  <el-select v-model="userInfo.gender" placeholder="请选择性别">
                    <el-option label="男" value="male" />
                    <el-option label="女" value="female" />
                    <el-option label="保密" value="other" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="生日" prop="birthday">
                  <el-date-picker
                    v-model="userInfo.birthday"
                    type="date"
                    placeholder="请选择生日"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-form-item label="部门" prop="department">
              <el-input v-model="userInfo.department" />
            </el-form-item>
            
            <el-form-item label="个人简介" prop="bio">
              <el-input
                v-model="userInfo.bio"
                type="textarea"
                :rows="3"
                placeholder="请输入个人简介"
              />
            </el-form-item>
            
            <el-form-item v-if="editMode">
              <el-button type="primary" @click="saveProfile" :loading="saving">
                保存
              </el-button>
              <el-button @click="resetForm">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-card>
    
    <!-- 账户安全 -->
    <el-card class="security-card">
      <template #header>
        <span>账户安全</span>
      </template>
      
      <div class="security-items">
        <div class="security-item">
          <div class="security-info">
            <div class="security-title">登录密码</div>
            <div class="security-desc">当前密码强度：强</div>
          </div>
          <el-button type="primary" link @click="changePassword">修改</el-button>
        </div>
        
        <el-divider />
        
        <div class="security-item">
          <div class="security-info">
            <div class="security-title">手机号绑定</div>
            <div class="security-desc">已绑定手机：{{ maskPhone(userInfo.phone) }}</div>
          </div>
          <el-button type="primary" link @click="changePhone">修改</el-button>
        </div>
        
        <el-divider />
        
        <div class="security-item">
          <div class="security-info">
            <div class="security-title">邮箱绑定</div>
            <div class="security-desc">已绑定邮箱：{{ maskEmail(userInfo.email) }}</div>
          </div>
          <el-button type="primary" link @click="changeEmail">修改</el-button>
        </div>
      </div>
    </el-card>
    
    <!-- 操作日志 -->
    <el-card class="log-card">
      <template #header>
        <span>最近登录记录</span>
      </template>
      
      <el-table :data="loginLogs" style="width: 100%">
        <el-table-column prop="loginTime" label="登录时间" width="180" />
        <el-table-column prop="loginIp" label="登录IP" width="150" />
        <el-table-column prop="loginLocation" label="登录地点" width="200" />
        <el-table-column prop="device" label="设备信息" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 修改密码对话框 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="400px">
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="当前密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            show-password
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPasswordChange" :loading="saving">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/store'

const userStore = useUserStore()

const editMode = ref(false)
const saving = ref(false)
const passwordDialogVisible = ref(false)

const profileFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

// 用户信息
const userInfo = reactive({
  username: userStore.username || 'admin',
  nickname: '系统管理员',
  email: 'admin@warehouse.com',
  phone: '13800138000',
  gender: 'male',
  birthday: '1990-01-01',
  department: '系统管理部',
  bio: '负责仓储管理系统的运营维护工作',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
})

// 密码修改表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const profileRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 登录日志数据
const loginLogs = ref([
  {
    loginTime: '2024-01-18 14:30:25',
    loginIp: '192.168.1.100',
    loginLocation: '北京市朝阳区',
    device: 'Chrome 120.0.0 / Windows 10',
    status: 'success'
  },
  {
    loginTime: '2024-01-18 09:15:42',
    loginIp: '192.168.1.100',
    loginLocation: '北京市朝阳区',
    device: 'Chrome 120.0.0 / Windows 10',
    status: 'success'
  },
  {
    loginTime: '2024-01-17 18:45:10',
    loginIp: '192.168.1.100',
    loginLocation: '北京市朝阳区',
    device: 'Chrome 120.0.0 / Windows 10',
    status: 'success'
  },
  {
    loginTime: '2024-01-17 08:30:55',
    loginIp: '192.168.1.100',
    loginLocation: '北京市朝阳区',
    device: 'Chrome 120.0.0 / Windows 10',
    status: 'success'
  }
])

// 保存个人信息
const saveProfile = async () => {
  if (!profileFormRef.value) return
  
  try {
    await profileFormRef.value.validate()
    saving.value = true
    
    // 模拟保存API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('个人信息保存成功')
    editMode.value = false
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

// 重置表单
const resetForm = () => {
  profileFormRef.value?.resetFields()
}

// 上传头像
const uploadAvatar = () => {
  ElMessage.info('头像上传功能开发中...')
}

// 修改密码
const changePassword = () => {
  passwordDialogVisible.value = true
}

// 提交密码修改
const submitPasswordChange = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    saving.value = true
    
    // 模拟修改密码API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('密码修改成功')
    passwordDialogVisible.value = false
    
    // 重置表单
    Object.keys(passwordForm).forEach(key => {
      passwordForm[key as keyof typeof passwordForm] = ''
    })
  } catch (error) {
    console.error('密码修改失败:', error)
  } finally {
    saving.value = false
  }
}

// 修改手机号
const changePhone = () => {
  ElMessage.info('手机号修改功能开发中...')
}

// 修改邮箱
const changeEmail = () => {
  ElMessage.info('邮箱修改功能开发中...')
}

// 掩码手机号
const maskPhone = (phone: string) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

// 掩码邮箱
const maskEmail = (email: string) => {
  if (!email) return ''
  const [username, domain] = email.split('@')
  if (username.length <= 2) return email
  const maskedUsername = username.charAt(0) + '***' + username.charAt(username.length - 1)
  return maskedUsername + '@' + domain
}
</script>

<style scoped lang="scss">
.profile-container {
  padding: $spacing-lg;
  
  .profile-card {
    margin-bottom: $spacing-lg;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }
    
    .profile-content {
      display: flex;
      gap: $spacing-xl;
      
      .avatar-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        
        .avatar-actions {
          margin-top: $spacing-md;
        }
      }
      
      .info-section {
        flex: 1;
      }
    }
  }
  
  .security-card {
    margin-bottom: $spacing-lg;
    
    .security-items {
      .security-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: $spacing-md 0;
        
        .security-info {
          .security-title {
            font-weight: 500;
            margin-bottom: $spacing-xs;
          }
          
          .security-desc {
            color: $text-secondary;
            font-size: $font-size-sm;
          }
        }
      }
    }
  }
  
  .log-card {
    .el-table {
      margin-top: $spacing-md;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .profile-container {
    padding: $spacing-md;
    
    .profile-content {
      flex-direction: column;
      gap: $spacing-md;
    }
  }
}
</style>