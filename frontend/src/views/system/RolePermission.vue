<template>
  <div class="role-permission">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">角色权限</h1>
        <p class="page-description">配置系统角色和权限分配</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreateRole" :icon="Plus">
          新增角色
        </el-button>
        <el-button @click="handleRefresh" :icon="Refresh">
          刷新
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 左侧角色列表 -->
      <el-col :span="8">
        <el-card class="role-card" shadow="never">
          <template #header>
            <span>角色列表</span>
          </template>
          <div class="role-list">
            <div
              v-for="role in roleList"
              :key="role.id"
              :class="['role-item', { active: selectedRole?.id === role.id }]"
              @click="selectRole(role)"
            >
              <div class="role-info">
                <div class="role-name">{{ role.name }}</div>
                <div class="role-desc">{{ role.description }}</div>
                <div class="role-meta">
                  <el-tag size="small" type="info">{{ role.userCount }} 个用户</el-tag>
                  <span class="create-time">{{ role.createTime }}</span>
                </div>
              </div>
              <div class="role-actions">
                <el-button
                  type="primary"
                  size="small"
                  :icon="Edit"
                  circle
                  @click.stop="handleEditRole(role)"
                />
                <el-button
                  type="danger"
                  size="small"
                  :icon="Delete"
                  circle
                  @click.stop="handleDeleteRole(role)"
                  :disabled="role.isSystem"
                />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧权限配置 -->
      <el-col :span="16">
        <el-card class="permission-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>权限配置</span>
              <el-button
                v-if="selectedRole"
                type="primary"
                size="small"
                @click="handleSavePermissions"
              >
                保存权限
              </el-button>
            </div>
          </template>
          
          <div v-if="selectedRole" class="permission-content">
            <el-tabs v-model="activeTab">
              <!-- 菜单权限 -->
              <el-tab-pane label="菜单权限" name="menu">
                <div class="permission-tree">
                  <el-tree
                    ref="menuTreeRef"
                    :data="menuTree"
                    :props="treeProps"
                    show-checkbox
                    node-key="id"
                    :default-checked-keys="selectedRole.menuIds"
                    :default-expanded-keys="expandedKeys"
                  >
                    <template #default="{ node, data }">
                      <span class="tree-node">
                        <el-icon v-if="data.icon" :size="16">
                          <component :is="data.icon" />
                        </el-icon>
                        <span>{{ node.label }}</span>
                      </span>
                    </template>
                  </el-tree>
                </div>
              </el-tab-pane>

              <!-- 功能权限 -->
              <el-tab-pane label="功能权限" name="function">
                <div class="function-permissions">
                  <div v-for="module in functionModules" :key="module.id" class="module-group">
                    <div class="module-header">
                      <el-checkbox
                        v-model="module.checkAll"
                        :indeterminate="module.indeterminate"
                        @change="handleCheckAllChange(module)"
                      >
                        {{ module.name }}
                      </el-checkbox>
                    </div>
                    <el-checkbox-group
                      v-model="module.checkedFunctions"
                      @change="handleFunctionChange(module)"
                    >
                      <el-checkbox
                        v-for="func in module.functions"
                        :key="func.id"
                        :label="func.id"
                      >
                        {{ func.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                  </div>
                </div>
              </el-tab-pane>

              <!-- 数据权限 -->
              <el-tab-pane label="数据权限" name="data">
                <div class="data-permissions">
                  <el-form label-width="120px">
                    <el-form-item label="数据范围">
                      <el-radio-group v-model="dataPermission.scope">
                        <el-radio label="all">全部数据</el-radio>
                        <el-radio label="department">本部门数据</el-radio>
                        <el-radio label="self">仅本人数据</el-radio>
                        <el-radio label="custom">自定义</el-radio>
                      </el-radio-group>
                    </el-form-item>
                    <el-form-item label="仓库权限" v-if="dataPermission.scope === 'custom'">
                      <el-select
                        v-model="dataPermission.warehouses"
                        multiple
                        placeholder="选择可访问的仓库"
                        style="width: 100%"
                      >
                        <el-option label="主仓库" value="WH001" />
                        <el-option label="原料仓库" value="WH002" />
                        <el-option label="成品仓库" value="WH003" />
                        <el-option label="临时仓库" value="WH004" />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="部门权限" v-if="dataPermission.scope === 'custom'">
                      <el-tree-select
                        v-model="dataPermission.departments"
                        :data="departmentTree"
                        multiple
                        :render-after-expand="false"
                        show-checkbox
                        check-strictly
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-form>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
          
          <el-empty v-else description="请选择角色进行权限配置" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog
      v-model="roleDialogVisible"
      :title="roleDialogTitle"
      width="500px"
    >
      <el-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input
            v-model="roleForm.code"
            placeholder="请输入角色编码"
            :disabled="isEditRole"
          />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number
            v-model="roleForm.sort"
            :min="0"
            :max="999"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="roleForm.status"
            active-value="active"
            inactive-value="inactive"
            active-text="启用"
            inactive-text="停用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import {
  Plus,
  Refresh,
  Edit,
  Delete,
  House,
  Box,
  Upload,
  Grid,
  Switch,
  Collection,
  Setting,
  DataAnalysis
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 当前选中的角色
const selectedRole = ref<any>(null)
const activeTab = ref('menu')

// 角色对话框
const roleDialogVisible = ref(false)
const roleDialogTitle = ref('新增角色')
const isEditRole = ref(false)
const roleFormRef = ref<FormInstance>()

// 角色表单
const roleForm = reactive({
  id: '',
  name: '',
  code: '',
  description: '',
  sort: 0,
  status: 'active'
})

// 表单校验规则
const roleRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '角色编码只能包含大写字母和下划线', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入角色描述', trigger: 'blur' }
  ]
})

// 角色列表
const roleList = ref([
  {
    id: '1',
    name: '系统管理员',
    code: 'ADMIN',
    description: '系统最高权限，可管理所有功能',
    userCount: 2,
    isSystem: true,
    createTime: '2024-01-01',
    menuIds: ['1', '2', '3', '4', '5', '6', '7', '8', '11', '12', '13', '14', '15', '21', '22', '23', '24', '31', '32', '33', '34', '41', '42', '43', '51', '52', '53', '61', '62', '63', '64', '71', '72', '73', '74']
  },
  {
    id: '2',
    name: '仓库主管',
    code: 'MANAGER',
    description: '管理仓库日常运营，审批权限',
    userCount: 5,
    isSystem: false,
    createTime: '2024-01-15',
    menuIds: ['1', '2', '3', '4', '5', '6', '11', '12', '13', '14', '15', '21', '22', '23', '24', '31', '32', '33', '34', '41', '42', '43', '51', '52', '53', '71', '72']
  },
  {
    id: '3',
    name: '仓管员',
    code: 'KEEPER',
    description: '执行仓库作业，管理库存',
    userCount: 12,
    isSystem: false,
    createTime: '2024-02-01',
    menuIds: ['1', '2', '3', '4', '5', '11', '12', '14', '15', '21', '22', '24', '31', '32', '33', '41', '42', '51', '52']
  },
  {
    id: '4',
    name: '操作员',
    code: 'OPERATOR',
    description: '基础操作权限，执行日常作业',
    userCount: 25,
    isSystem: false,
    createTime: '2024-02-15',
    menuIds: ['1', '2', '3', '11', '12', '14', '21', '22', '31', '32', '41', '42']
  },
  {
    id: '5',
    name: '访客',
    code: 'GUEST',
    description: '只读权限，仅可查看数据',
    userCount: 8,
    isSystem: false,
    createTime: '2024-03-01',
    menuIds: ['1', '31', '71', '72']
  }
])

// 菜单树
const menuTree = ref([
  {
    id: '1',
    label: '首页',
    icon: 'House',
    children: []
  },
  {
    id: '2',
    label: '入库管理',
    icon: 'Box',
    children: [
      { id: '11', label: '入库单列表' },
      { id: '12', label: '创建入库单' },
      { id: '13', label: '入库审核' },
      { id: '14', label: '收货登记' },
      { id: '15', label: '质检管理' }
    ]
  },
  {
    id: '3',
    label: '出库管理',
    icon: 'Upload',
    children: [
      { id: '21', label: '出库单列表' },
      { id: '22', label: '创建出库单' },
      { id: '23', label: '出库审核' },
      { id: '24', label: '拣货任务' }
    ]
  },
  {
    id: '4',
    label: '库存管理',
    icon: 'Grid',
    children: [
      { id: '31', label: '库存查询' },
      { id: '32', label: '库存状态' },
      { id: '33', label: '库存预警' },
      { id: '34', label: '盘点管理' }
    ]
  },
  {
    id: '5',
    label: '调拨管理',
    icon: 'Switch',
    children: [
      { id: '41', label: '调拨单列表' },
      { id: '42', label: '创建调拨单' },
      { id: '43', label: '调拨审批' }
    ]
  },
  {
    id: '6',
    label: '批次管理',
    icon: 'Collection',
    children: [
      { id: '51', label: '批次管理' },
      { id: '52', label: '批次追踪' },
      { id: '53', label: '效期管理' }
    ]
  },
  {
    id: '7',
    label: '基础数据',
    icon: 'Setting',
    children: [
      { id: '61', label: '物料主数据' },
      { id: '62', label: '供应商管理' },
      { id: '63', label: '仓库设置' },
      { id: '64', label: '参数配置' }
    ]
  },
  {
    id: '8',
    label: '报表中心',
    icon: 'DataAnalysis',
    children: [
      { id: '71', label: '库存报表' },
      { id: '72', label: '作业报表' },
      { id: '73', label: '财务报表' },
      { id: '74', label: '自定义报表' }
    ]
  }
])

// 树形控件配置
const treeProps = {
  children: 'children',
  label: 'label'
}

// 展开的节点
const expandedKeys = ref(['2', '3', '4', '5', '6', '7', '8'])

// 功能权限模块
const functionModules = ref([
  {
    id: 'inbound',
    name: '入库管理',
    checkAll: false,
    indeterminate: false,
    checkedFunctions: [],
    functions: [
      { id: 'inbound_create', name: '创建' },
      { id: 'inbound_edit', name: '编辑' },
      { id: 'inbound_delete', name: '删除' },
      { id: 'inbound_audit', name: '审核' },
      { id: 'inbound_export', name: '导出' }
    ]
  },
  {
    id: 'outbound',
    name: '出库管理',
    checkAll: false,
    indeterminate: false,
    checkedFunctions: [],
    functions: [
      { id: 'outbound_create', name: '创建' },
      { id: 'outbound_edit', name: '编辑' },
      { id: 'outbound_delete', name: '删除' },
      { id: 'outbound_audit', name: '审核' },
      { id: 'outbound_export', name: '导出' }
    ]
  },
  {
    id: 'inventory',
    name: '库存管理',
    checkAll: false,
    indeterminate: false,
    checkedFunctions: [],
    functions: [
      { id: 'inventory_adjust', name: '库存调整' },
      { id: 'inventory_freeze', name: '库存冻结' },
      { id: 'inventory_count', name: '库存盘点' },
      { id: 'inventory_export', name: '导出' }
    ]
  },
  {
    id: 'system',
    name: '系统管理',
    checkAll: false,
    indeterminate: false,
    checkedFunctions: [],
    functions: [
      { id: 'user_manage', name: '用户管理' },
      { id: 'role_manage', name: '角色管理' },
      { id: 'log_view', name: '日志查看' },
      { id: 'system_config', name: '系统配置' }
    ]
  }
])

// 数据权限
const dataPermission = reactive({
  scope: 'all',
  warehouses: [],
  departments: []
})

// 部门树
const departmentTree = ref([
  {
    value: '1',
    label: '总公司',
    children: [
      { value: '11', label: '仓储部' },
      { value: '12', label: '采购部' },
      { value: '13', label: '销售部' },
      { value: '14', label: '财务部' },
      { value: '15', label: '行政部' }
    ]
  }
])

// 菜单树引用
const menuTreeRef = ref()

// 选择角色
const selectRole = (role: any) => {
  selectedRole.value = role
  // 根据角色加载对应的权限配置
  loadRolePermissions(role)
}

// 加载角色权限
const loadRolePermissions = (role: any) => {
  // 加载菜单权限
  if (menuTreeRef.value) {
    menuTreeRef.value.setCheckedKeys(role.menuIds || [])
  }
  
  // 加载功能权限
  if (role.code === 'ADMIN') {
    functionModules.value.forEach(module => {
      module.checkedFunctions = module.functions.map(f => f.id)
      module.checkAll = true
      module.indeterminate = false
    })
  } else if (role.code === 'MANAGER') {
    functionModules.value.forEach(module => {
      if (module.id === 'system') {
        module.checkedFunctions = ['log_view']
        module.checkAll = false
        module.indeterminate = true
      } else {
        module.checkedFunctions = module.functions.map(f => f.id)
        module.checkAll = true
        module.indeterminate = false
      }
    })
  } else {
    functionModules.value.forEach(module => {
      module.checkedFunctions = []
      module.checkAll = false
      module.indeterminate = false
    })
  }
  
  // 加载数据权限
  if (role.code === 'ADMIN') {
    dataPermission.scope = 'all'
  } else if (role.code === 'MANAGER') {
    dataPermission.scope = 'department'
  } else {
    dataPermission.scope = 'self'
  }
}

// 处理全选
const handleCheckAllChange = (module: any) => {
  module.checkedFunctions = module.checkAll ? module.functions.map((f: any) => f.id) : []
  module.indeterminate = false
}

// 处理功能权限变化
const handleFunctionChange = (module: any) => {
  const checkedCount = module.checkedFunctions.length
  module.checkAll = checkedCount === module.functions.length
  module.indeterminate = checkedCount > 0 && checkedCount < module.functions.length
}

// 新增角色
const handleCreateRole = () => {
  roleDialogTitle.value = '新增角色'
  isEditRole.value = false
  Object.assign(roleForm, {
    id: '',
    name: '',
    code: '',
    description: '',
    sort: 0,
    status: 'active'
  })
  roleDialogVisible.value = true
}

// 编辑角色
const handleEditRole = (role: any) => {
  roleDialogTitle.value = '编辑角色'
  isEditRole.value = true
  Object.assign(roleForm, role)
  roleDialogVisible.value = true
}

// 提交角色
const handleSubmitRole = async () => {
  if (!roleFormRef.value) return
  
  await roleFormRef.value.validate((valid) => {
    if (valid) {
      roleDialogVisible.value = false
      ElMessage.success(isEditRole.value ? '编辑成功' : '新增成功')
    }
  })
}

// 删除角色
const handleDeleteRole = (role: any) => {
  ElMessageBox.confirm(
    `确定要删除角色 ${role.name} 吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

// 保存权限
const handleSavePermissions = () => {
  if (!selectedRole.value) return
  
  // 获取选中的菜单权限
  const checkedKeys = menuTreeRef.value.getCheckedKeys()
  
  ElMessage.success('权限保存成功')
}

// 刷新
const handleRefresh = () => {
  ElMessage.success('刷新成功')
}
</script>

<style scoped lang="scss">
.role-permission {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-content {
      .page-title {
        font-size: 24px;
        font-weight: 600;
        color: #1f2937;
        margin: 0 0 8px 0;
      }
      
      .page-description {
        color: #6b7280;
        margin: 0;
      }
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
  }
  
  .role-card {
    height: calc(100vh - 180px);
    
    :deep(.el-card__body) {
      padding: 0;
      height: calc(100% - 56px);
      overflow-y: auto;
    }
    
    .role-list {
      .role-item {
        padding: 16px;
        border-bottom: 1px solid #e5e7eb;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        transition: background-color 0.3s;
        
        &:hover {
          background-color: #f9fafb;
        }
        
        &.active {
          background-color: #eff6ff;
          border-left: 3px solid #3b82f6;
        }
        
        .role-info {
          flex: 1;
          
          .role-name {
            font-size: 16px;
            font-weight: 500;
            color: #1f2937;
            margin-bottom: 4px;
          }
          
          .role-desc {
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 8px;
          }
          
          .role-meta {
            display: flex;
            align-items: center;
            gap: 12px;
            
            .create-time {
              font-size: 12px;
              color: #9ca3af;
            }
          }
        }
        
        .role-actions {
          display: flex;
          gap: 8px;
        }
      }
    }
  }
  
  .permission-card {
    height: calc(100vh - 180px);
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    :deep(.el-card__body) {
      height: calc(100% - 56px);
      overflow-y: auto;
    }
    
    .permission-content {
      .permission-tree {
        .tree-node {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }
      
      .function-permissions {
        .module-group {
          margin-bottom: 24px;
          
          .module-header {
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e5e7eb;
          }
          
          .el-checkbox {
            margin-right: 20px;
            margin-bottom: 8px;
          }
        }
      }
      
      .data-permissions {
        :deep(.el-radio) {
          margin-right: 20px;
          margin-bottom: 8px;
        }
      }
    }
  }
}
</style>