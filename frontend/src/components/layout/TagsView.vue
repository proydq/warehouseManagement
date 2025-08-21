<template>
  <div class="tags-view-container">
    <div class="tags-view-wrapper">
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        :to="{ path: tag.path, query: tag.query }"
        :class="isActive(tag) ? 'active' : ''"
        class="tags-view-item"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        <span>{{ tag.title }}</span>
        <el-icon
          v-if="!isAffix(tag)"
          class="close-icon"
          @click.prevent.stop="closeSelectedTag(tag)"
        >
          <Close />
        </el-icon>
      </router-link>
    </div>
    
    <!-- 右键菜单 -->
    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="contextmenu"
    >
      <li @click="refreshSelectedTag(selectedTag)">
        <el-icon><Refresh /></el-icon>
        刷新
      </li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
        <el-icon><Close /></el-icon>
        关闭
      </li>
      <li @click="closeOthersTags">
        <el-icon><CircleClose /></el-icon>
        关闭其他
      </li>
      <li @click="closeAllTags(selectedTag)">
        <el-icon><FolderDelete /></el-icon>
        关闭所有
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store'
import { Close, Refresh, CircleClose, FolderDelete } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const visible = ref(false)
const top = ref(0)
const left = ref(0)
const selectedTag = ref<any>({})
const affixTags = ref<any[]>([])

const visitedViews = computed(() => appStore.visitedViews)

// 判断是否为当前激活标签
const isActive = (tag: any) => {
  return tag.path === route.path
}

// 判断是否为固定标签
const isAffix = (tag: any) => {
  return tag.meta && tag.meta.affix
}

// 添加标签
const addTag = () => {
  const { name } = route
  if (name && route.meta?.title) {
    appStore.addVisitedView({
      path: route.path,
      name: route.name,
      title: route.meta.title,
      query: route.query,
      meta: route.meta
    })
    appStore.addCachedView(name as string)
  }
}

// 关闭选中标签
const closeSelectedTag = (view: any) => {
  appStore.delVisitedView(view)
  appStore.delCachedView(view.name)
  
  if (isActive(view)) {
    toLastView(appStore.visitedViews, view)
  }
}

// 关闭其他标签
const closeOthersTags = () => {
  router.push(selectedTag.value)
  appStore.visitedViews.forEach((view: any) => {
    if (view.path !== selectedTag.value.path && !isAffix(view)) {
      appStore.delVisitedView(view)
      appStore.delCachedView(view.name)
    }
  })
}

// 关闭所有标签
const closeAllTags = (view: any) => {
  appStore.visitedViews.forEach((view: any) => {
    if (!isAffix(view)) {
      appStore.delVisitedView(view)
      appStore.delCachedView(view.name)
    }
  })
  
  if (affixTags.value.some(tag => tag.path === view.path)) {
    return
  }
  toLastView(appStore.visitedViews, view)
}

// 刷新选中标签
const refreshSelectedTag = (view: any) => {
  appStore.delCachedView(view.name)
  nextTick(() => {
    router.replace({ path: '/redirect' + view.path })
  })
}

// 跳转到最后一个视图
const toLastView = (visitedViews: any[], view: any) => {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.path)
  } else {
    if (view.name === 'Dashboard') {
      router.replace({ path: '/redirect/dashboard' })
    } else {
      router.push('/dashboard')
    }
  }
}

// 打开右键菜单
const openMenu = (tag: any, e: MouseEvent) => {
  const menuMinWidth = 105
  const offsetLeft = 0
  const offsetWidth = 300
  const maxLeft = offsetWidth - menuMinWidth
  const l = e.clientX - offsetLeft + 15
  
  if (l > maxLeft) {
    left.value = maxLeft
  } else {
    left.value = l
  }
  
  top.value = e.clientY
  visible.value = true
  selectedTag.value = tag
}

// 关闭右键菜单
const closeMenu = () => {
  visible.value = false
}

// 监听路由变化
watch(route, () => {
  addTag()
})

// 监听点击事件关闭菜单
watch(visible, (value) => {
  if (value) {
    document.body.addEventListener('click', closeMenu)
  } else {
    document.body.removeEventListener('click', closeMenu)
  }
})

// 初始化
addTag()
</script>

<style scoped lang="scss">
.tags-view-container {
  height: 40px;
  width: 100%;
  background: $bg-white;
  border-bottom: 1px solid $border-lighter;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, .12), 0 0 3px 0 rgba(0, 0, 0, .04);
  
  .tags-view-wrapper {
    display: flex;
    height: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    
    &::-webkit-scrollbar {
      height: 4px;
    }
    
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      position: relative;
      height: 32px;
      padding: 0 12px;
      margin: 4px 0 4px 4px;
      background: $bg-color;
      border: 1px solid $border-light;
      border-radius: 3px;
      color: $text-regular;
      text-decoration: none;
      font-size: 12px;
      white-space: nowrap;
      cursor: pointer;
      transition: all $transition-duration;
      
      &:hover {
        background: lighten($primary-color, 35%);
        border-color: lighten($primary-color, 20%);
        color: $primary-color;
      }
      
      &.active {
        background-color: $primary-color;
        color: $bg-white;
        border-color: $primary-color;
        
        &::before {
          content: '';
          background: $bg-white;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 4px;
        }
      }
      
      .close-icon {
        margin-left: 4px;
        border-radius: 50%;
        font-size: 12px;
        
        &:hover {
          background-color: rgba(0, 0, 0, .2);
        }
      }
    }
  }
  
  .contextmenu {
    margin: 0;
    background: $bg-white;
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: $text-primary;
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, .3);
    
    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      
      &:hover {
        background: $bg-color;
      }
      
      .el-icon {
        margin-right: 8px;
        font-size: 14px;
      }
    }
  }
}
</style>