<template>
  <el-breadcrumb separator="/" class="breadcrumb">
    <el-breadcrumb-item
      v-for="(item, index) in breadcrumbList"
      :key="item.path"
      :to="index === breadcrumbList.length - 1 ? undefined : item.path"
    >
      <el-icon v-if="item.icon" class="breadcrumb-icon">
        <component :is="item.icon" />
      </el-icon>
      {{ item.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

interface BreadcrumbItem {
  path: string
  title: string
  icon?: string
}

const breadcrumbList = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  const items: BreadcrumbItem[] = []
  
  matched.forEach((route, index) => {
    // 跳过第一个布局路由
    if (index === 0 && route.path === '/dashboard') return
    
    items.push({
      path: route.path,
      title: route.meta?.title as string,
      icon: route.meta?.icon as string
    })
  })
  
  return items
})
</script>

<style scoped lang="scss">
.breadcrumb {
  .breadcrumb-icon {
    margin-right: 4px;
    vertical-align: middle;
  }
  
  :deep(.el-breadcrumb__inner) {
    display: flex;
    align-items: center;
    color: $text-regular;
    
    &.is-link {
      color: $primary-color;
      
      &:hover {
        color: $primary-color;
      }
    }
  }
  
  :deep(.el-breadcrumb__separator) {
    color: $text-secondary;
    margin: 0 8px;
  }
}</style>