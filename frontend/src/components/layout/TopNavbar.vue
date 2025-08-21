<template>
  <div class="top-navbar">
    <!-- 左侧区域 -->
    <div class="navbar-left">
      <!-- 折叠按钮 -->
      <el-button
        type="text"
        :icon="collapsed ? Expand : Fold"
        @click="toggleSidebar"
        class="collapse-btn"
      />
      
      <!-- 面包屑导航 -->
      <Breadcrumb />
    </div>
    
    <!-- 右侧区域 -->
    <div class="navbar-right">
      <!-- 全屏按钮 -->
      <el-tooltip content="全屏" placement="bottom">
        <el-button
          type="text"
          :icon="isFullscreen ? Aim : FullScreen"
          @click="toggleFullscreen"
          class="action-btn"
        />
      </el-tooltip>
      
      <!-- 主题切换 -->
      <el-tooltip content="主题切换" placement="bottom">
        <el-button
          type="text"
          :icon="theme === 'dark' ? Sunny : Moon"
          @click="toggleTheme"
          class="action-btn"
        />
      </el-tooltip>
      
      <!-- 消息通知 -->
      <el-badge :value="12" :max="99" class="notification-badge">
        <el-button type="text" :icon="Bell" class="action-btn" />
      </el-badge>
      
      <!-- 用户信息下拉菜单 -->
      <el-dropdown trigger="click" class="user-dropdown">
        <div class="user-info">
          <el-avatar :size="32" :src="userStore.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'" />
          <span class="username">{{ userStore.nickname || userStore.username || '用户' }}</span>
          <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goToProfile">
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item @click="goToSettings">
              <el-icon><Setting /></el-icon>
              系统设置
            </el-dropdown-item>
            <el-dropdown-item divided @click="logout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppStore, useUserStore } from '@/store'
import {
  Expand,
  Fold,
  FullScreen,
  Aim,
  Sunny,
  Moon,
  Bell,
  User,
  Setting,
  SwitchButton,
  ArrowDown
} from '@element-plus/icons-vue'
import Breadcrumb from './Breadcrumb.vue'

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const isFullscreen = ref(false)

const collapsed = computed(() => appStore.sidebarCollapsed)
const theme = computed(() => appStore.theme)
const username = computed(() => userStore.username)

// 切换侧边栏
const toggleSidebar = () => {
  appStore.toggleSidebar()
}

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

// 切换主题
const toggleTheme = () => {
  const newTheme = theme.value === 'light' ? 'dark' : 'light'
  appStore.setTheme(newTheme)
  ElMessage.success(`已切换到${newTheme === 'dark' ? '暗黑' : '明亮'}主题`)
}

// 个人中心
const goToProfile = () => {
  router.push('/profile')
}

// 系统设置
const goToSettings = () => {
  router.push('/settings')
}

// 退出登录
const logout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await userStore.logout()
    router.push('/login')
  } catch (error) {
    // 用户取消或退出失败
    if (error !== 'cancel') {
      console.error('退出登录失败:', error)
    }
  }
}
</script>

<style scoped lang="scss">
.top-navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 $spacing-lg;
  
  .navbar-left {
    display: flex;
    align-items: center;
    
    .collapse-btn {
      margin-right: $spacing-lg;
      font-size: 18px;
      color: $text-regular;
      
      &:hover {
        color: $primary-color;
      }
    }
  }
  
  .navbar-right {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    
    .action-btn {
      font-size: 18px;
      color: $text-regular;
      
      &:hover {
        color: $primary-color;
      }
    }
    
    .notification-badge {
      margin-right: $spacing-sm;
    }
    
    .user-dropdown {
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
        
        .dropdown-icon {
          font-size: 12px;
          color: $text-secondary;
        }
      }
    }
  }
}
</style>