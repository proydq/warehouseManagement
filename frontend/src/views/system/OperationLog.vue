<template>
  <div class="operation-log">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">操作日志</h1>
        <p class="page-description">系统操作记录和审计日志</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="handleExport" :icon="Download">
          导出日志
        </el-button>
        <el-button type="danger" @click="handleClear" :icon="Delete">
          清理日志
        </el-button>
        <el-button @click="handleRefresh" :icon="Refresh">
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="今日操作次数" :value="todayStats.total">
            <template #suffix>次</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">较昨日</span>
            <span class="stat-value positive">+23.5%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="活跃用户数" :value="todayStats.activeUsers">
            <template #suffix>人</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">在线</span>
            <span class="stat-value">{{ todayStats.onlineUsers }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="异常操作" :value="todayStats.errors">
            <template #suffix>次</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">待处理</span>
            <span class="stat-value negative">{{ todayStats.pendingErrors }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="系统告警" :value="todayStats.warnings">
            <template #suffix>条</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">严重</span>
            <span class="stat-value negative">{{ todayStats.criticalWarnings }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询条件 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="日志类型">
          <el-select v-model="searchForm.logType" placeholder="全部类型" clearable>
            <el-option label="登录日志" value="login" />
            <el-option label="操作日志" value="operation" />
            <el-option label="异常日志" value="error" />
            <el-option label="系统日志" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select v-model="searchForm.module" placeholder="全部模块" clearable>
            <el-option label="入库管理" value="inbound" />
            <el-option label="出库管理" value="outbound" />
            <el-option label="库存管理" value="inventory" />
            <el-option label="系统管理" value="system" />
            <el-option label="基础数据" value="basic" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="searchForm.operator" placeholder="请输入操作人" clearable />
        </el-form-item>
        <el-form-item label="IP地址">
          <el-input v-model="searchForm.ipAddress" placeholder="请输入IP地址" clearable />
        </el-form-item>
        <el-form-item label="操作时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="操作结果">
          <el-select v-model="searchForm.result" placeholder="全部结果" clearable>
            <el-option label="成功" value="success" />
            <el-option label="失败" value="fail" />
            <el-option label="异常" value="error" />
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

    <!-- 日志列表 -->
    <el-card class="table-card" shadow="never">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部日志" name="all" />
        <el-tab-pane label="登录日志" name="login" />
        <el-tab-pane label="操作日志" name="operation" />
        <el-tab-pane label="异常日志" name="error" />
        <el-tab-pane label="系统日志" name="system" />
      </el-tabs>

      <el-table
        :data="logList"
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="日志ID" width="100" />
        <el-table-column prop="logType" label="日志类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getLogTypeColor(row.logType)" size="small">
              {{ getLogTypeText(row.logType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="操作模块" width="120">
          <template #default="{ row }">
            {{ getModuleText(row.module) }}
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="ipAddress" label="IP地址" width="140" />
        <el-table-column prop="location" label="操作地点" width="150" show-overflow-tooltip />
        <el-table-column prop="browser" label="浏览器" width="120" show-overflow-tooltip />
        <el-table-column prop="result" label="操作结果" width="100">
          <template #default="{ row }">
            <el-tag :type="getResultType(row.result)" size="small">
              {{ getResultText(row.result) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="耗时" width="100">
          <template #default="{ row }">
            {{ row.duration }}ms
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" width="160" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">详情</el-button>
            <el-button type="text" @click="handleDelete(row)" style="color: #f56c6c">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[20, 50, 100, 200]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 日志详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="日志详情"
      width="800px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志ID">{{ currentLog?.id }}</el-descriptions-item>
        <el-descriptions-item label="日志类型">
          <el-tag :type="getLogTypeColor(currentLog?.logType)" size="small">
            {{ getLogTypeText(currentLog?.logType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ getModuleText(currentLog?.module) }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentLog?.operator }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ currentLog?.createTime }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog?.ipAddress }}</el-descriptions-item>
        <el-descriptions-item label="操作地点" :span="2">{{ currentLog?.location }}</el-descriptions-item>
        <el-descriptions-item label="用户代理" :span="2">{{ currentLog?.userAgent }}</el-descriptions-item>
        <el-descriptions-item label="操作内容" :span="2">{{ currentLog?.action }}</el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <pre style="margin: 0">{{ currentLog?.requestParams }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应结果" :span="2">
          <pre style="margin: 0">{{ currentLog?.responseData }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="异常信息" :span="2" v-if="currentLog?.errorMsg">
          <el-alert :title="currentLog?.errorMsg" type="error" :closable="false" />
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import {
  Refresh,
  Download,
  Delete,
  Search
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 今日统计
const todayStats = reactive({
  total: 3456,
  activeUsers: 48,
  onlineUsers: 12,
  errors: 15,
  pendingErrors: 3,
  warnings: 8,
  criticalWarnings: 2
})

// 搜索表单
const searchForm = reactive({
  logType: '',
  module: '',
  operator: '',
  ipAddress: '',
  dateRange: [],
  result: ''
})

// 当前标签页
const activeTab = ref('all')
const loading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(856)

// 日志详情
const detailDialogVisible = ref(false)
const currentLog = ref<any>(null)

// 选中的日志
const selectedLogs = ref([])

// 日志列表数据
const logList = ref([
  {
    id: '10001',
    logType: 'login',
    module: 'system',
    action: '用户登录系统',
    operator: '张三',
    ipAddress: '192.168.1.100',
    location: '上海市浦东新区',
    browser: 'Chrome 120.0.0',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    result: 'success',
    duration: 125,
    createTime: '2025-01-19 09:30:15',
    requestParams: '{"username":"zhangsan","loginType":"password"}',
    responseData: '{"code":200,"msg":"登录成功","token":"xxx"}'
  },
  {
    id: '10002',
    logType: 'operation',
    module: 'inbound',
    action: '创建入库单 IN202501190001',
    operator: '李四',
    ipAddress: '192.168.1.101',
    location: '北京市朝阳区',
    browser: 'Edge 120.0.0',
    result: 'success',
    duration: 320,
    createTime: '2025-01-19 09:25:30'
  },
  {
    id: '10003',
    logType: 'error',
    module: 'outbound',
    action: '出库单审核失败 OUT202501190002',
    operator: '王五',
    ipAddress: '192.168.1.102',
    location: '广州市天河区',
    browser: 'Firefox 121.0',
    result: 'fail',
    duration: 85,
    createTime: '2025-01-19 09:20:45',
    errorMsg: '库存不足，无法出库'
  },
  {
    id: '10004',
    logType: 'system',
    module: 'system',
    action: '系统自动备份数据库',
    operator: 'System',
    ipAddress: '127.0.0.1',
    location: '本地',
    browser: '-',
    result: 'success',
    duration: 5680,
    createTime: '2025-01-19 03:00:00'
  },
  {
    id: '10005',
    logType: 'operation',
    module: 'inventory',
    action: '执行库存盘点 ST202501190001',
    operator: '赵六',
    ipAddress: '192.168.1.103',
    location: '深圳市南山区',
    browser: 'Safari 17.0',
    result: 'success',
    duration: 1250,
    createTime: '2025-01-19 09:15:20'
  },
  {
    id: '10006',
    logType: 'login',
    module: 'system',
    action: '用户退出系统',
    operator: '钱七',
    ipAddress: '192.168.1.104',
    location: '杭州市西湖区',
    browser: 'Chrome 120.0.0',
    result: 'success',
    duration: 45,
    createTime: '2025-01-19 09:10:30'
  },
  {
    id: '10007',
    logType: 'error',
    module: 'system',
    action: '用户登录失败，密码错误',
    operator: '测试用户',
    ipAddress: '192.168.1.200',
    location: '成都市高新区',
    browser: 'Chrome 119.0.0',
    result: 'fail',
    duration: 65,
    createTime: '2025-01-19 09:05:15',
    errorMsg: '用户名或密码错误'
  },
  {
    id: '10008',
    logType: 'operation',
    module: 'basic',
    action: '新增物料 M00156',
    operator: '孙八',
    ipAddress: '192.168.1.105',
    location: '武汉市洪山区',
    browser: 'Edge 120.0.0',
    result: 'success',
    duration: 180,
    createTime: '2025-01-19 09:00:45'
  },
  {
    id: '10009',
    logType: 'system',
    module: 'system',
    action: '清理过期日志文件',
    operator: 'System',
    ipAddress: '127.0.0.1',
    location: '本地',
    browser: '-',
    result: 'success',
    duration: 2340,
    createTime: '2025-01-19 02:00:00'
  },
  {
    id: '10010',
    logType: 'operation',
    module: 'outbound',
    action: '拣货任务完成 PK202501190001',
    operator: '周九',
    ipAddress: '192.168.1.106',
    location: '南京市江宁区',
    browser: 'Chrome 120.0.0',
    result: 'success',
    duration: 450,
    createTime: '2025-01-19 08:55:30'
  }
])

// 获取日志类型颜色
const getLogTypeColor = (type: string) => {
  const colorMap: any = {
    login: 'success',
    operation: '',
    error: 'danger',
    system: 'warning'
  }
  return colorMap[type] || ''
}

// 获取日志类型文本
const getLogTypeText = (type: string) => {
  const textMap: any = {
    login: '登录日志',
    operation: '操作日志',
    error: '异常日志',
    system: '系统日志'
  }
  return textMap[type] || type
}

// 获取模块文本
const getModuleText = (module: string) => {
  const moduleMap: any = {
    inbound: '入库管理',
    outbound: '出库管理',
    inventory: '库存管理',
    system: '系统管理',
    basic: '基础数据'
  }
  return moduleMap[module] || module
}

// 获取结果类型
const getResultType = (result: string) => {
  const typeMap: any = {
    success: 'success',
    fail: 'danger',
    error: 'warning'
  }
  return typeMap[result] || ''
}

// 获取结果文本
const getResultText = (result: string) => {
  const textMap: any = {
    success: '成功',
    fail: '失败',
    error: '异常'
  }
  return textMap[result] || result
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
    logType: '',
    module: '',
    operator: '',
    ipAddress: '',
    dateRange: [],
    result: ''
  })
  handleSearch()
}

const handleTabChange = () => {
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('正在导出日志...')
}

const handleClear = () => {
  ElMessageBox.confirm(
    '确定要清理30天前的日志吗？此操作不可恢复。',
    '清理确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('日志清理成功')
  })
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('刷新成功')
  }, 500)
}

const viewDetail = (row: any) => {
  currentLog.value = row
  detailDialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除日志 ${row.id} 吗？`,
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
  selectedLogs.value = val
}

const handleSizeChange = () => {
  handleSearch()
}

const handleCurrentChange = () => {
  handleSearch()
}
</script>

<style scoped lang="scss">
.operation-log {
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
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      .stat-footer {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid #e5e7eb;
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .stat-label {
          font-size: 12px;
          color: #6b7280;
        }
        
        .stat-value {
          font-size: 14px;
          font-weight: 600;
          
          &.positive {
            color: #16a34a;
          }
          
          &.negative {
            color: #dc2626;
          }
        }
      }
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