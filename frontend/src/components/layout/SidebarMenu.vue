<template>
  <div class="sidebar-menu">
    <!-- Logo区域 -->
    <div class="logo" :class="{ collapsed: collapsed }">
      <el-icon v-if="collapsed" :size="28" color="#fff">
        <Box />
      </el-icon>
      <template v-else>
        <el-icon :size="28" color="#fff" class="logo-icon">
          <Box />
        </el-icon>
        <span class="logo-title">仓储管理</span>
      </template>
    </div>
    
    <!-- 菜单列表 -->
    <el-menu
      :default-active="activeMenu"
      :collapse="collapsed"
      :unique-opened="true"
      background-color="#001529"
      text-color="rgba(255,255,255,0.9)"
      active-text-color="#fff"
      :collapse-transition="false"
      router
    >
      <el-menu-item index="/dashboard">
        <el-icon><House /></el-icon>
        <template #title>首页</template>
      </el-menu-item>
      
      <el-sub-menu index="/inbound">
        <template #title>
          <el-icon><Box /></el-icon>
          <span>入库管理</span>
        </template>
        <el-menu-item index="/inbound/list">
          <el-icon><List /></el-icon>
          <template #title>入库单列表</template>
        </el-menu-item>
        <el-menu-item index="/inbound/create">
          <el-icon><Plus /></el-icon>
          <template #title>创建入库单</template>
        </el-menu-item>
        <el-menu-item index="/inbound/audit">
          <el-icon><Select /></el-icon>
          <template #title>入库审核</template>
        </el-menu-item>
        <el-menu-item index="/inbound/receive">
          <el-icon><Goods /></el-icon>
          <template #title>收货登记</template>
        </el-menu-item>
        <el-menu-item index="/inbound/quality">
          <el-icon><MagicStick /></el-icon>
          <template #title>质检管理</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/outbound">
        <template #title>
          <el-icon><Upload /></el-icon>
          <span>出库管理</span>
        </template>
        <el-menu-item index="/outbound/list">
          <el-icon><List /></el-icon>
          <template #title>出库单列表</template>
        </el-menu-item>
        <el-menu-item index="/outbound/create">
          <el-icon><Plus /></el-icon>
          <template #title>创建出库单</template>
        </el-menu-item>
        <el-menu-item index="/outbound/audit">
          <el-icon><Select /></el-icon>
          <template #title>出库审核</template>
        </el-menu-item>
        <el-menu-item index="/outbound/picking">
          <el-icon><Operation /></el-icon>
          <template #title>拣货任务</template>
        </el-menu-item>
        <el-menu-item index="/outbound/review-packing">
          <el-icon><Box /></el-icon>
          <template #title>复核包装</template>
        </el-menu-item>
        <el-menu-item index="/outbound/shipping">
          <el-icon><Promotion /></el-icon>
          <template #title>发货确认</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/inventory">
        <template #title>
          <el-icon><Grid /></el-icon>
          <span>库存管理</span>
        </template>
        <el-menu-item index="/inventory/query">
          <el-icon><Search /></el-icon>
          <template #title>库存查询</template>
        </el-menu-item>
        <el-menu-item index="/inventory/status">
          <el-icon><Switch /></el-icon>
          <template #title>库存状态</template>
        </el-menu-item>
        <el-menu-item index="/inventory/alerts">
          <el-icon><Warning /></el-icon>
          <template #title>库存预警</template>
        </el-menu-item>
        <el-menu-item index="/inventory/location">
          <el-icon><Location /></el-icon>
          <template #title>库位管理</template>
        </el-menu-item>
        <el-menu-item index="/inventory/count">
          <el-icon><DocumentChecked /></el-icon>
          <template #title>盘点管理</template>
        </el-menu-item>
        <el-menu-item index="/inventory/count-execution">
          <el-icon><Monitor /></el-icon>
          <template #title>盘点执行</template>
        </el-menu-item>
        <el-menu-item index="/inventory/variance">
          <el-icon><Tools /></el-icon>
          <template #title>差异处理</template>
        </el-menu-item>
        <el-menu-item index="/inventory/reports">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>盘点报告</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/transfer">
        <template #title>
          <el-icon><Switch /></el-icon>
          <span>调拨管理</span>
        </template>
        <el-menu-item index="/transfer/list">
          <el-icon><List /></el-icon>
          <template #title>调拨单列表</template>
        </el-menu-item>
        <el-menu-item index="/transfer/create">
          <el-icon><Plus /></el-icon>
          <template #title>创建调拨单</template>
        </el-menu-item>
        <el-menu-item index="/transfer/audit">
          <el-icon><Select /></el-icon>
          <template #title>调拨审批</template>
        </el-menu-item>
        <el-menu-item index="/transfer/execution">
          <el-icon><Operation /></el-icon>
          <template #title>调拨执行</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/batch">
        <template #title>
          <el-icon><Collection /></el-icon>
          <span>批次管理</span>
        </template>
        <el-menu-item index="/batch/management">
          <el-icon><Grid /></el-icon>
          <template #title>批次管理</template>
        </el-menu-item>
        <el-menu-item index="/batch/tracking">
          <el-icon><Connection /></el-icon>
          <template #title>批次追踪</template>
        </el-menu-item>
        <el-menu-item index="/batch/expiry">
          <el-icon><Timer /></el-icon>
          <template #title>效期管理</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/basic">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>基础数据</span>
        </template>
        <el-menu-item index="/basic/material">
          <el-icon><Goods /></el-icon>
          <template #title>物料主数据</template>
        </el-menu-item>
        <el-menu-item index="/basic/properties">
          <el-icon><Setting /></el-icon>
          <template #title>物料属性</template>
        </el-menu-item>
        <el-menu-item index="/basic/inbound-type">
          <el-icon><Files /></el-icon>
          <template #title>入库类型管理</template>
        </el-menu-item>
        <el-menu-item index="/basic/supplier">
          <el-icon><OfficeBuilding /></el-icon>
          <template #title>供应商管理</template>
        </el-menu-item>
        <el-menu-item index="/basic/warehouse">
          <el-icon><Suitcase /></el-icon>
          <template #title>仓库设置</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/report">
        <template #title>
          <el-icon><DataAnalysis /></el-icon>
          <span>报表中心</span>
        </template>
        <el-menu-item index="/report/inventory">
          <el-icon><Histogram /></el-icon>
          <template #title>库存报表</template>
        </el-menu-item>
        <el-menu-item index="/report/operation">
          <el-icon><TrendCharts /></el-icon>
          <template #title>作业报表</template>
        </el-menu-item>
      </el-sub-menu>
      
      <el-sub-menu index="/system">
        <template #title>
          <el-icon><Tools /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item index="/system/user">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>
        <el-menu-item index="/system/role">
          <el-icon><UserFilled /></el-icon>
          <template #title>角色权限</template>
        </el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store'
import {
  House,
  Box,
  List,
  Plus,
  Select,
  Goods,
  MagicStick,
  Upload,
  Operation,
  Promotion,
  Grid,
  Search,
  Switch,
  Warning,
  Location,
  DocumentChecked,
  DataBoard,
  DataAnalysis,
  Histogram,
  TrendCharts,
  Tools,
  User,
  UserFilled,
  Setting,
  Files,
  OfficeBuilding,
  Suitcase,
  Monitor,
  Collection,
  Connection,
  Timer
} from '@element-plus/icons-vue'

const route = useRoute()
const appStore = useAppStore()

const collapsed = computed(() => appStore.sidebarCollapsed)
const activeMenu = computed(() => route.path)
</script>

<style scoped lang="scss">
.sidebar-menu {
  height: 100%;
  
  .logo {
    display: flex;
    align-items: center;
    justify-content: center;
    height: $header-height;
    background-color: #002140;
    transition: all $transition-duration;
    
    &.collapsed {
      padding: 0;
    }
    
    .logo-icon {
      margin-right: $spacing-sm;
    }
    
    .logo-title {
      color: #fff;
      font-size: 18px;
      font-weight: 500;
      white-space: nowrap;
    }
  }
  
  .el-menu {
    border-right: none;
    height: calc(100vh - #{$header-height});
    overflow-y: auto;
    overflow-x: hidden;
    
    &:not(.el-menu--collapse) {
      width: $sidebar-width;
    }
    
    .el-menu-item {
      &.is-active {
        background-color: #1890ff !important;
        
        &::before {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          border-right: 3px solid #fff;
        }
      }
    }
    
    .el-sub-menu__title {
      color: rgba(255, 255, 255, 0.9) !important;
      
      &:hover {
        background-color: #1c2438 !important;
        color: #fff !important;
      }
    }
    
    .el-menu-item {
      color: rgba(255, 255, 255, 0.9) !important;
      
      &:hover {
        background-color: #1c2438 !important;
        color: #fff !important;
      }
      
      &.is-active {
        color: #fff !important;
      }
    }
    
    // 确保子菜单项文字颜色清晰
    .el-sub-menu .el-menu-item {
      color: rgba(255, 255, 255, 0.85) !important;
      
      &:hover {
        color: #fff !important;
      }
      
      &.is-active {
        color: #fff !important;
      }
    }
    
    // 子菜单标题文字颜色
    .el-sub-menu__title span {
      color: rgba(255, 255, 255, 0.9) !important;
    }
  }
}
</style>