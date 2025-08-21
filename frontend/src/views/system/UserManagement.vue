<template>
  <div class="user-management">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">用户管理</h1>
        <p class="page-description">管理系统用户账号、权限和基本信息</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreate" :icon="Plus">
          新增用户
        </el-button>
        <el-button @click="handleRefresh" :icon="Refresh">
          刷新
        </el-button>
      </div>
    </div>

    <!-- 搜索条件 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="searchForm.realName" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item label="部门">
          <el-select v-model="searchForm.department" placeholder="选择部门" clearable>
            <el-option label="仓储部" value="warehouse" />
            <el-option label="采购部" value="purchase" />
            <el-option label="销售部" value="sales" />
            <el-option label="财务部" value="finance" />
            <el-option label="行政部" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="选择角色" clearable>
            <el-option label="系统管理员" value="admin" />
            <el-option label="仓库主管" value="manager" />
            <el-option label="仓管员" value="keeper" />
            <el-option label="操作员" value="operator" />
            <el-option label="访客" value="guest" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
            <el-option label="锁定" value="locked" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            查询
          </el-button>
          <el-button @click="handleReset" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户列表 -->
    <el-card class="table-card" shadow="never">
      <el-table 
        :data="userList" 
        stripe 
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="姓名" width="120" />
        <el-table-column prop="department" label="部门" width="120">
          <template #default="{ row }">
            {{ getDepartmentText(row.department) }}
          </template>
        </el-table-column>
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="mobile" label="手机号" width="130" />
        <el-table-column prop="lastLoginTime" label="最后登录" width="160" />
        <el-table-column prop="loginCount" label="登录次数" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="inactive"
              active-text="启用"
              inactive-text="停用"
              @change="handleStatusChange(row)"
              style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <div style="display: flex; gap: 8px;">
              <el-button type="primary" size="small" @click="handleEdit(row)" :icon="Edit">
                编辑
              </el-button>
              <el-button type="warning" size="small" @click="handleResetPassword(row)" :icon="Key">
                重置密码
              </el-button>
              <el-button type="info" size="small" @click="handleViewLogs(row)" :icon="Document">
                日志
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(row)" :icon="Delete">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="userForm.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!isEdit">
          <el-input
            v-model="userForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword" v-if="!isEdit">
          <el-input
            v-model="userForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-select v-model="userForm.department" placeholder="选择部门">
            <el-option label="仓储部" value="warehouse" />
            <el-option label="采购部" value="purchase" />
            <el-option label="销售部" value="sales" />
            <el-option label="财务部" value="finance" />
            <el-option label="行政部" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="选择角色">
            <el-option label="系统管理员" value="admin" />
            <el-option label="仓库主管" value="manager" />
            <el-option label="仓管员" value="keeper" />
            <el-option label="操作员" value="operator" />
            <el-option label="访客" value="guest" />
          </el-select>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="userForm.mobile" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="userForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import {
  Plus,
  Refresh,
  Search,
  Edit,
  Delete,
  Key,
  Document
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  username: '',
  realName: '',
  department: '',
  role: '',
  status: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(168)
const loading = ref(false)

// 对话框
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const isEdit = ref(false)
const userFormRef = ref<FormInstance>()

// 用户表单
const userForm = reactive({
  id: '',
  username: '',
  realName: '',
  password: '',
  confirmPassword: '',
  department: '',
  role: '',
  email: '',
  mobile: '',
  remark: ''
})

// 表单校验规则
const userRules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value !== userForm.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  department: [
    { required: true, message: '请选择部门', trigger: 'change' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
})

// 用户列表数据
const userList = ref([
  {
    id: '1',
    username: 'admin',
    realName: '系统管理员',
    department: 'admin',
    role: 'admin',
    email: 'admin@warehouse.com',
    mobile: '13800138000',
    lastLoginTime: '2025-01-19 09:30:00',
    loginCount: 256,
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: '2',
    username: 'zhangsan',
    realName: '张三',
    department: 'warehouse',
    role: 'manager',
    email: 'zhangsan@warehouse.com',
    mobile: '13800138001',
    lastLoginTime: '2025-01-19 08:45:00',
    loginCount: 189,
    status: 'active',
    createTime: '2024-03-15 10:30:00'
  },
  {
    id: '3',
    username: 'lisi',
    realName: '李四',
    department: 'warehouse',
    role: 'keeper',
    email: 'lisi@warehouse.com',
    mobile: '13800138002',
    lastLoginTime: '2025-01-18 17:30:00',
    loginCount: 145,
    status: 'active',
    createTime: '2024-04-20 09:00:00'
  },
  {
    id: '4',
    username: 'wangwu',
    realName: '王五',
    department: 'warehouse',
    role: 'operator',
    email: 'wangwu@warehouse.com',
    mobile: '13800138003',
    lastLoginTime: '2025-01-18 16:45:00',
    loginCount: 98,
    status: 'active',
    createTime: '2024-05-10 14:20:00'
  },
  {
    id: '5',
    username: 'zhaoliu',
    realName: '赵六',
    department: 'purchase',
    role: 'manager',
    email: 'zhaoliu@warehouse.com',
    mobile: '13800138004',
    lastLoginTime: '2025-01-17 18:00:00',
    loginCount: 167,
    status: 'active',
    createTime: '2024-03-20 11:00:00'
  },
  {
    id: '6',
    username: 'qianqi',
    realName: '钱七',
    department: 'sales',
    role: 'operator',
    email: 'qianqi@warehouse.com',
    mobile: '13800138005',
    lastLoginTime: '2025-01-16 17:30:00',
    loginCount: 56,
    status: 'inactive',
    createTime: '2024-06-15 09:30:00'
  },
  {
    id: '7',
    username: 'sunba',
    realName: '孙八',
    department: 'finance',
    role: 'operator',
    email: 'sunba@warehouse.com',
    mobile: '13800138006',
    lastLoginTime: '2025-01-15 16:20:00',
    loginCount: 78,
    status: 'active',
    createTime: '2024-07-01 10:00:00'
  },
  {
    id: '8',
    username: 'zhoujiu',
    realName: '周九',
    department: 'warehouse',
    role: 'keeper',
    email: 'zhoujiu@warehouse.com',
    mobile: '13800138007',
    lastLoginTime: '2025-01-19 07:30:00',
    loginCount: 123,
    status: 'active',
    createTime: '2024-04-25 13:30:00'
  },
  {
    id: '9',
    username: 'wushi',
    realName: '吴十',
    department: 'warehouse',
    role: 'operator',
    email: 'wushi@warehouse.com',
    mobile: '13800138008',
    lastLoginTime: '2025-01-18 15:45:00',
    loginCount: 89,
    status: 'locked',
    createTime: '2024-08-10 09:00:00'
  },
  {
    id: '10',
    username: 'guest01',
    realName: '访客用户',
    department: 'admin',
    role: 'guest',
    email: 'guest@warehouse.com',
    mobile: '13800138009',
    lastLoginTime: '2025-01-10 14:30:00',
    loginCount: 12,
    status: 'active',
    createTime: '2024-09-01 10:00:00'
  }
])

// 选中的用户
const selectedUsers = ref([])

// 获取部门文本
const getDepartmentText = (dept: string) => {
  const deptMap: any = {
    warehouse: '仓储部',
    purchase: '采购部',
    sales: '销售部',
    finance: '财务部',
    admin: '行政部'
  }
  return deptMap[dept] || dept
}

// 获取角色文本
const getRoleText = (role: string) => {
  const roleMap: any = {
    admin: '系统管理员',
    manager: '仓库主管',
    keeper: '仓管员',
    operator: '操作员',
    guest: '访客'
  }
  return roleMap[role] || role
}

// 获取角色标签类型
const getRoleType = (role: string) => {
  const typeMap: any = {
    admin: 'danger',
    manager: 'warning',
    keeper: 'success',
    operator: '',
    guest: 'info'
  }
  return typeMap[role] || ''
}

// 事件处理
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询完成')
  }, 500)
}

const handleReset = () => {
  Object.assign(searchForm, {
    username: '',
    realName: '',
    department: '',
    role: '',
    status: ''
  })
  handleSearch()
}

const handleCreate = () => {
  dialogTitle.value = '新增用户'
  isEdit.value = false
  Object.assign(userForm, {
    id: '',
    username: '',
    realName: '',
    password: '',
    confirmPassword: '',
    department: '',
    role: '',
    email: '',
    mobile: '',
    remark: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑用户'
  isEdit.value = true
  Object.assign(userForm, {
    ...row,
    password: '',
    confirmPassword: ''
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!userFormRef.value) return
  
  await userFormRef.value.validate((valid) => {
    if (valid) {
      dialogVisible.value = false
      ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    }
  })
}

const handleStatusChange = (row: any) => {
  const action = row.status === 'active' ? '启用' : '停用'
  ElMessage.success(`已${action}用户 ${row.realName}`)
}

const handleResetPassword = (row: any) => {
  ElMessageBox.confirm(
    `确定要重置用户 ${row.realName} 的密码吗？重置后密码为：123456`,
    '重置密码',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('密码重置成功')
  })
}

const handleViewLogs = (row: any) => {
  ElMessage.info(`查看用户 ${row.realName} 的操作日志`)
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除用户 ${row.realName} 吗？`,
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

const handleSelectionChange = (val: any) => {
  selectedUsers.value = val
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('刷新成功')
  }, 500)
}

const handleSizeChange = () => {
  handleSearch()
}

const handleCurrentChange = () => {
  handleSearch()
}
</script>

<style scoped lang="scss">
.user-management {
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
  
  .search-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .table-card {
    :deep(.el-card__body) {
      padding: 20px;
    }
    
    .pagination-container {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  }
}
</style>