import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: {
      title: '用户登录',
      requiresAuth: false
    }
  },
  {
    path: '/system-select',
    name: 'SystemSelect',
    component: () => import('@/views/auth/SystemSelect.vue'),
    meta: {
      title: '系统选择',
      requiresAuth: true
    }
  },
  {
    path: '/dashboard',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: {
      title: '控制台',
      requiresAuth: true
    },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: {
          title: '首页',
          icon: 'House'
        }
      },
      // 入库管理模块
      {
        path: '/inbound',
        name: 'Inbound',
        redirect: '/inbound/list',
        meta: {
          title: '入库管理',
          icon: 'Box'
        },
        children: [
          {
            path: 'list',
            name: 'InboundList',
            component: () => import('@/views/inbound/InboundList.vue'),
            meta: {
              title: '入库单列表',
              icon: 'List'
            }
          },
          {
            path: 'create',
            name: 'InboundCreate',
            component: () => import('@/views/inbound/InboundCreate.vue'),
            meta: {
              title: '创建入库单',
              icon: 'Plus'
            }
          },
          {
            path: 'audit',
            name: 'InboundAudit',
            component: () => import('@/views/inbound/InboundAudit.vue'),
            meta: {
              title: '入库审核',
              icon: 'Select'
            }
          },
          {
            path: 'receive',
            name: 'InboundReceive',
            component: () => import('@/views/inbound/InboundReceive.vue'),
            meta: {
              title: '收货登记',
              icon: 'Goods'
            }
          },
          {
            path: 'quality',
            name: 'QualityCheck',
            component: () => import('@/views/inbound/QualityCheck.vue'),
            meta: {
              title: '质检管理',
              icon: 'MagicStick'
            }
          }
        ]
      },
      // 出库管理模块
      {
        path: '/outbound',
        name: 'Outbound',
        redirect: '/outbound/list',
        meta: {
          title: '出库管理',
          icon: 'Upload'
        },
        children: [
          {
            path: 'list',
            name: 'OutboundList',
            component: () => import('@/views/outbound/OutboundList.vue'),
            meta: {
              title: '出库单列表',
              icon: 'List'
            }
          },
          {
            path: 'create',
            name: 'OutboundCreate',
            component: () => import('@/views/outbound/OutboundCreate.vue'),
            meta: {
              title: '创建出库单',
              icon: 'Plus'
            }
          },
          {
            path: 'audit',
            name: 'OutboundAudit',
            component: () => import('@/views/outbound/OutboundAudit.vue'),
            meta: {
              title: '出库审核',
              icon: 'Select'
            }
          },
          {
            path: 'picking',
            name: 'PickingTask',
            component: () => import('@/views/outbound/PickingTask.vue'),
            meta: {
              title: '拣货任务',
              icon: 'Operation'
            }
          },
          {
            path: 'picking/:id',
            name: 'PickingExecution',
            component: () => import('@/views/outbound/PickingExecution.vue'),
            meta: {
              title: '拣货执行',
              icon: 'Coordinate'
            }
          },
          {
            path: 'review-packing',
            name: 'ReviewPacking',
            component: () => import('@/views/outbound/ReviewPacking.vue'),
            meta: {
              title: '复核包装',
              icon: 'Box'
            }
          },
          {
            path: 'shipping',
            name: 'ShippingConfirmation',
            component: () => import('@/views/outbound/ShippingConfirmation.vue'),
            meta: {
              title: '发货确认',
              icon: 'Truck'
            }
          }
        ]
      },
      // 库存管理模块
      {
        path: '/inventory',
        name: 'Inventory',
        redirect: '/inventory/query',
        meta: {
          title: '库存管理',
          icon: 'Grid'
        },
        children: [
          {
            path: 'query',
            name: 'InventoryQuery',
            component: () => import('@/views/inventory/InventoryQuery.vue'),
            meta: {
              title: '库存查询',
              icon: 'Search'
            }
          },
          {
            path: 'status',
            name: 'InventoryStatus',
            component: () => import('@/views/inventory/InventoryStatus.vue'),
            meta: {
              title: '库存状态',
              icon: 'Switch'
            }
          },
          {
            path: 'alerts',
            name: 'InventoryAlerts',
            component: () => import('@/views/inventory/InventoryAlerts.vue'),
            meta: {
              title: '库存预警',
              icon: 'Warning'
            }
          },
          {
            path: 'location',
            name: 'LocationManagement',
            component: () => import('@/views/inventory/LocationManagement.vue'),
            meta: {
              title: '库位管理',
              icon: 'Location'
            }
          },
          {
            path: 'count',
            name: 'StockTakingPlan',
            component: () => import('@/views/inventory/StockTakingPlan.vue'),
            meta: {
              title: '盘点管理',
              icon: 'DocumentChecked'
            }
          },
          {
            path: 'count-execution',
            name: 'StockTakingExecution',
            component: () => import('@/views/inventory/StockTakingExecution.vue'),
            meta: {
              title: '盘点执行',
              icon: 'Monitor'
            }
          },
          {
            path: 'variance',
            name: 'VarianceProcessing',
            component: () => import('@/views/inventory/VarianceProcessing.vue'),
            meta: {
              title: '差异处理',
              icon: 'Tools'
            }
          },
          {
            path: 'reports',
            name: 'StockTakingReports',
            component: () => import('@/views/inventory/StockTakingReports.vue'),
            meta: {
              title: '盘点报告',
              icon: 'DataAnalysis'
            }
          }
        ]
      },
      // 调拨管理模块
      {
        path: '/transfer',
        name: 'Transfer',
        redirect: '/transfer/list',
        meta: {
          title: '调拨管理',
          icon: 'Switch'
        },
        children: [
          {
            path: 'list',
            name: 'TransferList',
            component: () => import('@/views/transfer/TransferList.vue'),
            meta: {
              title: '调拨单列表',
              icon: 'List'
            }
          },
          {
            path: 'create',
            name: 'TransferCreate',
            component: () => import('@/views/transfer/TransferCreate.vue'),
            meta: {
              title: '创建调拨单',
              icon: 'Plus'
            }
          },
          {
            path: 'audit',
            name: 'TransferAudit',
            component: () => import('@/views/transfer/TransferAudit.vue'),
            meta: {
              title: '调拨审批',
              icon: 'Select'
            }
          },
          {
            path: 'execution',
            name: 'TransferExecution',
            component: () => import('@/views/transfer/TransferExecution.vue'),
            meta: {
              title: '调拨执行',
              icon: 'Operation'
            }
          }
        ]
      },
      // 批次管理模块
      {
        path: '/batch',
        name: 'Batch',
        redirect: '/batch/management',
        meta: {
          title: '批次管理',
          icon: 'Collection'
        },
        children: [
          {
            path: 'management',
            name: 'BatchManagement',
            component: () => import('@/views/batch/BatchManagement.vue'),
            meta: {
              title: '批次管理',
              icon: 'Grid'
            }
          },
          {
            path: 'tracking',
            name: 'BatchTracking',
            component: () => import('@/views/batch/BatchTracking.vue'),
            meta: {
              title: '批次追踪',
              icon: 'Connection'
            }
          },
          {
            path: 'expiry',
            name: 'ExpiryManagement',
            component: () => import('@/views/batch/ExpiryManagement.vue'),
            meta: {
              title: '效期管理',
              icon: 'Timer'
            }
          }
        ]
      },
      // 个人中心
      {
        path: '/profile',
        name: 'Profile',
        component: () => import('@/views/profile/Profile.vue'),
        meta: {
          title: '个人中心',
          icon: 'User'
        }
      },
      // 基础数据管理
      {
        path: '/basic',
        name: 'Basic',
        redirect: '/basic/inbound-type',
        meta: {
          title: '基础数据',
          icon: 'Setting'
        },
        children: [
          {
            path: 'material',
            name: 'MaterialMaster',
            component: () => import('@/views/basic/MaterialList.vue'),
            meta: {
              title: '物料管理',
              icon: 'Goods'
            }
          },
          {
            path: 'material/detail/:id',
            name: 'MaterialDetail',
            component: () => import('@/views/basic/MaterialDetail.vue'),
            meta: {
              title: '物料详情',
              icon: 'Goods',
              hidden: true
            }
          },
          {
            path: 'properties',
            name: 'MaterialProperties',
            component: () => import('@/views/basic/MaterialProperties.vue'),
            meta: {
              title: '物料属性',
              icon: 'Setting'
            }
          },
          {
            path: 'supplier',
            name: 'SupplierManagement',
            component: () => import('@/views/basic/SupplierManagement.vue'),
            meta: {
              title: '供应商管理',
              icon: 'OfficeBuilding'
            }
          },
          {
            path: 'warehouse',
            name: 'WarehouseSettings',
            component: () => import('@/views/basic/WarehouseSettings.vue'),
            meta: {
              title: '仓库设置',
              icon: 'Suitcase'
            }
          },
          {
            path: 'inbound-type',
            name: 'InboundType',
            component: () => import('@/views/basic/InboundType.vue'),
            meta: {
              title: '入库类型管理',
              icon: 'Files'
            }
          }
        ]
      },
      // 报表中心
      {
        path: '/report',
        name: 'Report',
        redirect: '/report/inventory',
        meta: {
          title: '报表中心',
          icon: 'DataAnalysis'
        },
        children: [
          {
            path: 'inventory',
            name: 'InventoryReport',
            component: () => import('@/views/report/InventoryReport.vue'),
            meta: {
              title: '库存报表',
              icon: 'Histogram'
            }
          },
          {
            path: 'operation',
            name: 'OperationReport',
            component: () => import('@/views/report/OperationReport.vue'),
            meta: {
              title: '作业报表',
              icon: 'DataAnalysis'
            }
          },
          {
            path: 'financial',
            name: 'FinancialReport',
            component: () => import('@/views/report/FinancialReport.vue'),
            meta: {
              title: '财务报表',
              icon: 'Coin'
            }
          },
          {
            path: 'custom',
            name: 'CustomReport',
            component: () => import('@/views/report/CustomReport.vue'),
            meta: {
              title: '自定义报表',
              icon: 'Edit'
            }
          }
        ]
      },
      // 系统管理
      {
        path: '/system',
        name: 'System',
        redirect: '/system/user',
        meta: {
          title: '系统管理',
          icon: 'Setting'
        },
        children: [
          {
            path: 'user',
            name: 'UserManagement',
            component: () => import('@/views/system/UserManagement.vue'),
            meta: {
              title: '用户管理',
              icon: 'User'
            }
          },
          {
            path: 'role',
            name: 'RolePermission',
            component: () => import('@/views/system/RolePermission.vue'),
            meta: {
              title: '角色权限',
              icon: 'Lock'
            }
          },
          {
            path: 'log',
            name: 'OperationLog',
            component: () => import('@/views/system/OperationLog.vue'),
            meta: {
              title: '操作日志',
              icon: 'Document'
            }
          },
          {
            path: 'settings',
            name: 'SystemSettings',
            component: () => import('@/views/system/SystemSettings.vue'),
            meta: {
              title: '系统设置',
              icon: 'Tools'
            }
          }
        ]
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  console.log('路由守卫：从', from.path, '到', to.path)
  
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 仓储管理系统`
  }
  
  // 获取用户store
  const { useUserStore } = await import('@/store')
  const userStore = useUserStore()
  
  const requiresAuth = to.meta?.requiresAuth
  const isAuthenticated = userStore.isAuthenticated
  
  console.log('路由守卫：需要认证？', requiresAuth, '是否已认证？', isAuthenticated)
  
  // 如果访问根路径且已登录，直接跳转到dashboard
  if (to.path === '/' && isAuthenticated) {
    console.log('路由守卫：从根路径跳转到dashboard')
    next('/dashboard')
    return
  }
  
  // 如果已登录但访问登录页，跳转到dashboard
  if (to.path === '/login' && isAuthenticated) {
    console.log('路由守卫：已登录用户访问登录页，跳转到dashboard')
    next('/dashboard')
    return
  }
  
  // 需要认证的路由
  if (requiresAuth) {
    if (!isAuthenticated) {
      console.log('路由守卫：需要认证但未登录，跳转到登录页')
      next('/login')
      return
    }
    
    // 如果有token但没有用户信息，尝试获取用户信息
    if (userStore.token && !userStore.userInfo) {
      try {
        console.log('路由守卫：尝试获取用户信息')
        await userStore.fetchUserInfo()
      } catch (error) {
        console.error('获取用户信息失败:', error)
        await userStore.logout()
        next('/login')
        return
      }
    }
    
    // 检查路由权限
    const requiredPermissions = to.meta?.permissions as string[]
    const requiredRoles = to.meta?.roles as string[]
    
    if (requiredPermissions && requiredPermissions.length > 0) {
      if (!userStore.hasAnyPermission(requiredPermissions)) {
        console.log('路由守卫：权限不足')
        next('/403') // 需要创建403页面
        return
      }
    }
    
    if (requiredRoles && requiredRoles.length > 0) {
      if (!userStore.hasAnyRole(requiredRoles)) {
        console.log('路由守卫：角色权限不足')
        next('/403')
        return
      }
    }
  }
  
  console.log('路由守卫：允许访问', to.path)
  next()
})

export default router