<template>
  <div class="main-layout">
    <!-- 侧边栏 -->
    <el-aside :width="sidebarWidth" class="sidebar">
      <SidebarMenu />
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container class="main-container">
      <!-- 顶部导航 -->
      <el-header class="navbar">
        <TopNavbar />
      </el-header>
      
      <!-- 标签页导航 -->
      <div class="tags-view">
        <TagsView />
      </div>
      
      <!-- 内容区域 -->
      <el-main class="content">
        <router-view v-slot="{ Component }">
          <keep-alive :include="cachedViews">
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/store'
import SidebarMenu from '@/components/layout/SidebarMenu.vue'
import TopNavbar from '@/components/layout/TopNavbar.vue'
import TagsView from '@/components/layout/TagsView.vue'

const appStore = useAppStore()

const sidebarWidth = computed(() => 
  appStore.sidebarCollapsed ? '64px' : '240px'
)

const cachedViews = computed(() => appStore.cachedViews)
</script>

<style scoped lang="scss">
.main-layout {
  height: 100vh;
  display: flex;
  
  .sidebar {
    background-color: #001529;
    transition: width $transition-duration;
    overflow: hidden;
    box-shadow: 2px 0 6px rgba(0, 21, 41, .35);
    z-index: $z-index-fixed;
  }
  
  .main-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  
  .navbar {
    background-color: $bg-white;
    border-bottom: 1px solid $border-light;
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    z-index: $z-index-sticky;
    padding: 0;
    height: $header-height !important;
  }
  
  .tags-view {
    background-color: $bg-white;
    border-bottom: 1px solid $border-lighter;
    height: 40px;
  }
  
  .content {
    background-color: $bg-page;
    overflow-y: auto;
    padding: 0;
    flex: 1;
    min-height: 0;
  }
}
</style>