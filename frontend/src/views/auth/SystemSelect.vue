<template>
  <div class="system-select-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <el-icon :size="32" color="#409eff">
            <Box />
          </el-icon>
          <span class="company-name">智慧仓储管理平台</span>
        </div>
        <div class="header-right">
          <el-button type="text" @click="goToSettings">
            <el-icon><Setting /></el-icon>
            系统设置
          </el-button>
          <el-button type="text" @click="handleLogout">
            <el-icon><SwitchButton /></el-icon>
            退出登录
          </el-button>
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :size="32" :src="userInfo?.avatar" />
              <span class="username">{{ userInfo?.nickname || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
                <el-dropdown-item @click="changePassword">修改密码</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
    
    <!-- 主内容区 -->
    <div class="main-content">
      <div class="content-wrapper">
        <h1 class="page-title">选择要进入的系统</h1>
        <p class="page-description">请选择您要访问的业务系统模块</p>
        
        <div class="system-grid">
          <div
            v-for="system in systemList"
            :key="system.id"
            :class="['system-card', { 'disabled': !system.enabled }]"
            @click="enterSystem(system)"
          >
            <div class="system-icon" :class="{ 'gray-icon': !system.enabled }">
              <el-icon :size="48">
                <component :is="system.icon" />
              </el-icon>
            </div>
            
            <h3 class="system-name">{{ system.name }}</h3>
            <p class="system-description">{{ system.description }}</p>
            
            <div class="system-status">
              <el-tag v-if="system.enabled" type="success" size="small">已对接</el-tag>
              <el-tag v-else type="info" size="small">未对接</el-tag>
            </div>
            
            <div v-if="system.enabled" class="system-features">
              <el-tag
                v-for="feature in system.features"
                :key="feature"
                size="small"
                class="feature-tag"
              >
                {{ feature }}
              </el-tag>
            </div>
          </div>
        </div>
        
        <!-- 系统统计 -->
        <div class="system-stats">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon">
                    <el-icon color="#67c23a"><CircleCheck /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ enabledSystemCount }}</div>
                    <div class="stat-label">已对接系统</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon">
                    <el-icon color="#e6a23c"><Clock /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ totalSystemCount - enabledSystemCount }}</div>
                    <div class="stat-label">待对接系统</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon">
                    <el-icon color="#409eff"><User /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ onlineUserCount }}</div>
                    <div class="stat-label">在线用户</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon">
                    <el-icon color="#f56c6c"><DataAnalysis /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">99.9%</div>
                    <div class="stat-label">系统可用率</div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store'
import {
  Box,
  Setting,
  SwitchButton,
  ArrowDown,
  User,
  CircleCheck,
  Clock,
  DataAnalysis,
  DataBoard,
  Upload,
  Location,
  DocumentChecked,
  Switch,
  Goods,
  OfficeBuilding,
  Suitcase,
  Histogram,
  TrendCharts,
  Tools,
  UserFilled
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)

// 系统列表数据
const systemList = ref([
  {
    id: 1,
    name: '仓储管理系统',
    description: '全面的仓库作业管理，包含入库、出库、库存等核心功能',
    icon: 'Box',
    enabled: true,
    route: '/dashboard',
    features: ['入库管理', '出库管理', '库存查询', '盘点管理']
  },
  {
    id: 2,
    name: '运输管理系统',
    description: '运输计划、车辆调度、配送跟踪等运输相关功能',
    icon: 'Upload',
    enabled: false,
    route: '/transport',
    features: ['运输计划', '车辆管理', '配送跟踪']
  },
  {
    id: 3,
    name: '订单管理系统',
    description: '订单处理、客户管理、销售分析等订单相关功能',
    icon: 'DocumentChecked',
    enabled: false,
    route: '/order',
    features: ['订单处理', '客户管理', '销售分析']
  },
  {
    id: 4,
    name: '财务管理系统',
    description: '成本核算、费用管理、财务报表等财务相关功能',
    icon: 'DataAnalysis',
    enabled: false,
    route: '/finance',
    features: ['成本核算', '费用管理', '财务报表']
  },
  {
    id: 5,
    name: '供应商管理系统',
    description: '供应商信息、采购管理、供应商评估等功能',
    icon: 'OfficeBuilding',
    enabled: true,
    route: '/supplier',
    features: ['供应商管理', '采购管理', '供应商评估']
  },
  {
    id: 6,
    name: '质量管理系统',
    description: '质检标准、质检流程、质量追溯等质量相关功能',
    icon: 'Tools',
    enabled: false,
    route: '/quality',
    features: ['质检管理', '质量追溯', '质量分析']
  }
])

// 统计数据
const enabledSystemCount = computed(() => 
  systemList.value.filter(system => system.enabled).length
)
const totalSystemCount = computed(() => systemList.value.length)
const onlineUserCount = ref(156)

// 进入系统
const enterSystem = (system: any) => {
  if (!system.enabled) {
    ElMessage.warning('该系统暂未对接，敬请期待')
    return
  }
  
  ElMessage.success(`正在进入${system.name}...`)
  router.push(system.route)
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
    ElMessage.success('退出成功')
  })
}

// 个人中心
const goToProfile = () => {
  ElMessage.info('个人中心功能开发中...')
}

// 修改密码
const changePassword = () => {
  ElMessage.info('修改密码功能开发中...')
}

// 系统设置
const goToSettings = () => {
  ElMessage.info('系统设置功能开发中...')
}
</script>

<style scoped lang="scss">
.system-select-container {
  min-height: 100vh;
  background-color: $bg-page;
  
  .page-header {
    background-color: $bg-white;
    border-bottom: 1px solid $border-light;
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 $spacing-xl;
      height: $header-height;
      max-width: 1200px;
      margin: 0 auto;
      
      .header-left {
        display: flex;
        align-items: center;
        
        .company-name {
          margin-left: $spacing-sm;
          font-size: 18px;
          font-weight: 500;
          color: $text-primary;
        }
      }
      
      .header-right {
        display: flex;
        align-items: center;
        gap: $spacing-lg;
        
        .user-info {
          display: flex;
          align-items: center;
          cursor: pointer;
          padding: $spacing-xs $spacing-sm;
          border-radius: 4px;
          transition: background-color $transition-duration;
          
          &:hover {
            background-color: $bg-color;
          }
          
          .username {
            margin: 0 $spacing-xs 0 $spacing-sm;
            font-size: $font-size-base;
            color: $text-primary;
          }
        }
      }
    }
  }
  
  .main-content {
    padding: $spacing-xl;
    
    .content-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      
      .page-title {
        text-align: center;
        font-size: 32px;
        font-weight: 500;
        color: $text-primary;
        margin-bottom: $spacing-sm;
      }
      
      .page-description {
        text-align: center;
        font-size: $font-size-lg;
        color: $text-secondary;
        margin-bottom: $spacing-xl;
      }
      
      .system-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: $spacing-lg;
        margin-bottom: $spacing-xl;
        
        .system-card {
          background: $bg-white;
          border-radius: 8px;
          padding: $spacing-xl;
          box-shadow: $box-shadow-light;
          cursor: pointer;
          transition: all $transition-duration;
          text-align: center;
          
          &:hover:not(.disabled) {
            transform: translateY(-5px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
          }
          
          &.disabled {
            cursor: not-allowed;
            
            .system-icon,
            .system-name,
            .system-description {
              color: $text-placeholder;
            }
          }
          
          .system-icon {
            margin-bottom: $spacing-lg;
            color: $primary-color;
            
            &.gray-icon {
              color: $text-placeholder;
            }
          }
          
          .system-name {
            font-size: 20px;
            font-weight: 500;
            color: $text-primary;
            margin-bottom: $spacing-sm;
          }
          
          .system-description {
            font-size: $font-size-base;
            color: $text-secondary;
            margin-bottom: $spacing-md;
            line-height: 1.5;
          }
          
          .system-status {
            margin-bottom: $spacing-sm;
          }
          
          .system-features {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: $spacing-xs;
            
            .feature-tag {
              background-color: lighten($primary-color, 35%);
              border: none;
              color: $primary-color;
            }
          }
        }
      }
      
      .system-stats {
        .stat-card {
          .stat-content {
            display: flex;
            align-items: center;
            
            .stat-icon {
              margin-right: $spacing-md;
              font-size: 32px;
            }
            
            .stat-info {
              .stat-value {
                font-size: 24px;
                font-weight: 600;
                color: $text-primary;
                line-height: 1;
                margin-bottom: 4px;
              }
              
              .stat-label {
                font-size: $font-size-sm;
                color: $text-secondary;
              }
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .system-select-container {
    .page-header .header-content {
      padding: 0 $spacing-md;
      flex-direction: column;
      height: auto;
      padding-top: $spacing-md;
      padding-bottom: $spacing-md;
      gap: $spacing-sm;
    }
    
    .main-content {
      padding: $spacing-md;
      
      .system-grid {
        grid-template-columns: 1fr;
      }
      
      .system-stats .el-col {
        margin-bottom: $spacing-md;
      }
    }
  }
}
</style>