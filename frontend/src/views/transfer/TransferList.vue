<template>
  <div class="transfer-list">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">调拨单列表</h1>
        <p class="page-description">调拨单管理和状态跟踪</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="$router.push('/transfer/create')">
          <el-icon><Plus /></el-icon>
          创建调拨单
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#409EFF"><Document /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总调拨单数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#E6A23C"><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.pending }}</div>
              <div class="stat-label">待审批</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#67C23A"><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.approved }}</div>
              <div class="stat-label">已通过</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#F56C6C"><Switch /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.inTransit }}</div>
              <div class="stat-label">调拨中</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="调拨单号">
          <el-input v-model="searchForm.transferNo" placeholder="请输入调拨单号" clearable />
        </el-form-item>
        <el-form-item label="调拨类型">
          <el-select v-model="searchForm.transferType" placeholder="请选择调拨类型" clearable>
            <el-option label="仓库间调拨" value="warehouse" />
            <el-option label="库区间调拨" value="area" />
            <el-option label="库位间调拨" value="location" />
            <el-option label="紧急调拨" value="emergency" />
            <el-option label="补货调拨" value="replenishment" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待审批" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="调拨中" value="in_transit" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择优先级" clearable>
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshRight /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 调拨单列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>调拨单列表</span>
          <div>
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="table">表格</el-radio-button>
              <el-radio-button label="card">卡片</el-radio-button>
            </el-radio-group>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'">
        <el-table :data="transferList" style="width: 100%" v-loading="loading">
          <el-table-column prop="transferNo" label="调拨单号" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewDetail(row)">
                {{ row.transferNo }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="transferType" label="调拨类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTransferTypeTagType(row.transferType)">
                {{ getTransferTypeText(row.transferType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="getPriorityTagType(row.priority)" size="small">
                {{ getPriorityText(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="fromWarehouse" label="调出仓库" width="120" />
          <el-table-column prop="toWarehouse" label="调入仓库" width="120" />
          <el-table-column prop="materialCount" label="物料数" width="80" align="center" />
          <el-table-column prop="totalQty" label="总数量" width="100" align="right" />
          <el-table-column prop="totalValue" label="总价值" width="120" align="right">
            <template #default="{ row }">
              ¥{{ row.totalValue.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="applicant" label="申请人" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="申请时间" width="120" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewDetail(row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button v-if="canEdit(row)" link type="warning" @click="editTransfer(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button v-if="canCancel(row)" link type="danger" @click="cancelTransfer(row)">
                <el-icon><Close /></el-icon>
                取消
              </el-button>
              <el-dropdown @command="(command) => handleMoreAction(command, row)">
                <el-button link>
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="print">打印</el-dropdown-item>
                    <el-dropdown-item command="export">导出</el-dropdown-item>
                    <el-dropdown-item v-if="row.status === 'completed'" command="archive" divided>归档</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-else>
        <el-row :gutter="20">
          <el-col :span="8" v-for="transfer in transferList" :key="transfer.id">
            <div class="transfer-card">
              <div class="card-header">
                <div class="transfer-info">
                  <div class="transfer-no">{{ transfer.transferNo }}</div>
                  <el-tag :type="getStatusTagType(transfer.status)" size="small">
                    {{ getStatusText(transfer.status) }}
                  </el-tag>
                </div>
                <el-tag :type="getPriorityTagType(transfer.priority)" size="small">
                  {{ getPriorityText(transfer.priority) }}
                </el-tag>
              </div>
              
              <div class="card-content">
                <div class="transfer-detail">
                  <div class="detail-item">
                    <span class="label">调拨类型:</span>
                    <span class="value">{{ getTransferTypeText(transfer.transferType) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">调出仓库:</span>
                    <span class="value">{{ transfer.fromWarehouse }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">调入仓库:</span>
                    <span class="value">{{ transfer.toWarehouse }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">物料数量:</span>
                    <span class="value">{{ transfer.materialCount }} 种</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">总价值:</span>
                    <span class="value">¥{{ transfer.totalValue.toLocaleString() }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">申请人:</span>
                    <span class="value">{{ transfer.applicant }}</span>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div class="time-info">{{ transfer.createTime }}</div>
                <div class="actions">
                  <el-button link type="primary" @click="viewDetail(transfer)">查看</el-button>
                  <el-button v-if="canEdit(transfer)" link type="warning" @click="editTransfer(transfer)">编辑</el-button>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 调拨单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="调拨单详情"
      width="1200px"
      :close-on-click-modal="false"
    >
      <div v-if="currentTransfer" class="transfer-detail">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3>基本信息</h3>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调拨单号:</span>
                <span class="value">{{ currentTransfer.transferNo }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调拨类型:</span>
                <span class="value">{{ getTransferTypeText(currentTransfer.transferType) }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">优先级:</span>
                <el-tag :type="getPriorityTagType(currentTransfer.priority)" size="small">
                  {{ getPriorityText(currentTransfer.priority) }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调出仓库:</span>
                <span class="value">{{ currentTransfer.fromWarehouse }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调入仓库:</span>
                <span class="value">{{ currentTransfer.toWarehouse }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">当前状态:</span>
                <el-tag :type="getStatusTagType(currentTransfer.status)">
                  {{ getStatusText(currentTransfer.status) }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 物料明细 -->
        <div class="detail-section">
          <h3>物料明细</h3>
          <el-table :data="currentTransfer.materials" style="width: 100%">
            <el-table-column prop="materialCode" label="物料编码" width="120" />
            <el-table-column prop="materialName" label="物料名称" min-width="200" />
            <el-table-column prop="specification" label="规格" width="120" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="batchNo" label="批次号" width="120" />
            <el-table-column prop="transferQty" label="调拨数量" width="100" align="right" />
            <el-table-column prop="unitPrice" label="单价" width="100" align="right">
              <template #default="{ row }">
                ¥{{ row.unitPrice.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="totalAmount" label="总金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ (row.transferQty * row.unitPrice).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Download,
  Document,
  Clock,
  CircleCheck,
  Switch,
  Search,
  RefreshRight,
  Refresh,
  View,
  Edit,
  Close,
  ArrowDown
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const viewMode = ref('table')
const detailDialogVisible = ref(false)

// 统计数据
const stats = reactive({
  total: 156,
  pending: 12,
  approved: 28,
  inTransit: 15
})

// 查询表单
const searchForm = reactive({
  transferNo: '',
  transferType: '',
  status: '',
  priority: '',
  dateRange: null as any
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 156
})

// 当前调拨单
const currentTransfer = ref<any>(null)

// 调拨单列表
const transferList = ref([
  {
    id: '1',
    transferNo: 'TF20240118001',
    transferType: 'warehouse',
    priority: 'high',
    fromWarehouse: '主仓库',
    toWarehouse: '分拣仓',
    materialCount: 5,
    totalQty: 200,
    totalValue: 15600,
    applicant: '张三',
    status: 'pending',
    createTime: '2024-01-18',
    materials: [
      {
        materialCode: 'MAT001',
        materialName: '标准螺丝 M8*20',
        specification: 'M8*20',
        unit: '个',
        batchNo: 'B20240115001',
        transferQty: 50,
        unitPrice: 0.5
      }
    ]
  },
  {
    id: '2',
    transferNo: 'TF20240118002',
    transferType: 'emergency',
    priority: 'urgent',
    fromWarehouse: '主仓库',
    toWarehouse: '冷库',
    materialCount: 3,
    totalQty: 80,
    totalValue: 12800,
    applicant: '李四',
    status: 'approved',
    createTime: '2024-01-18',
    materials: []
  }
])

// 获取调拨类型文本
const getTransferTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    warehouse: '仓库间调拨',
    area: '库区间调拨',
    location: '库位间调拨',
    emergency: '紧急调拨',
    replenishment: '补货调拨'
  }
  return typeMap[type] || type
}

// 获取调拨类型标签类型
const getTransferTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    warehouse: 'primary',
    area: 'success',
    location: 'info',
    emergency: 'danger',
    replenishment: 'warning'
  }
  return typeMap[type] || ''
}

// 获取优先级文本
const getPriorityText = (priority: string) => {
  const priorityMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return priorityMap[priority] || priority
}

// 获取优先级标签类型
const getPriorityTagType = (priority: string) => {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'primary',
    high: 'warning',
    urgent: 'danger'
  }
  return typeMap[priority] || ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    in_transit: '调拨中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    in_transit: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

// 判断是否可编辑
const canEdit = (transfer: any) => {
  return transfer.status === 'pending'
}

// 判断是否可取消
const canCancel = (transfer: any) => {
  return ['pending', 'approved'].includes(transfer.status)
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    transferNo: '',
    transferType: '',
    status: '',
    priority: '',
    dateRange: null
  })
  handleSearch()
}

// 刷新数据
const refreshData = () => {
  loadData()
}

// 加载数据
const loadData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}

// 查看详情
const viewDetail = (transfer: any) => {
  currentTransfer.value = transfer
  detailDialogVisible.value = true
}

// 编辑调拨单
const editTransfer = (transfer: any) => {
  router.push(`/transfer/edit/${transfer.id}`)
}

// 取消调拨单
const cancelTransfer = (transfer: any) => {
  ElMessageBox.confirm(`确定要取消调拨单"${transfer.transferNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    transfer.status = 'cancelled'
    ElMessage.success('取消成功')
  })
}

// 更多操作
const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'print':
      ElMessage.success(`正在打印调拨单: ${row.transferNo}`)
      break
    case 'export':
      ElMessage.success(`正在导出调拨单: ${row.transferNo}`)
      break
    case 'archive':
      ElMessage.success(`已归档调拨单: ${row.transferNo}`)
      break
  }
}

// 导出数据
const exportData = () => {
  ElMessage.success('正在导出数据...')
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  loadData()
}

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.transfer-list {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-content {
      .page-title {
        margin: 0 0 8px 0;
        font-size: 24px;
        font-weight: 600;
        color: #1f2937;
      }
      
      .page-description {
        margin: 0;
        color: #6b7280;
        font-size: 14px;
      }
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .stats-overview {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      
      .stat-icon {
        margin-right: 16px;
        
        .el-icon {
          font-size: 32px;
        }
      }
      
      .stat-content {
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 14px;
          color: #6b7280;
        }
      }
    }
  }

  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    & > div {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .transfer-card {
    background: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    margin-bottom: 20px;
    overflow: hidden;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
      
      .transfer-info {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .transfer-no {
          font-weight: 600;
          color: #1f2937;
        }
      }
    }
    
    .card-content {
      padding: 20px;
      
      .transfer-detail {
        .detail-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          
          .label {
            color: #6b7280;
          }
          
          .value {
            color: #1f2937;
            font-weight: 500;
          }
        }
      }
    }
    
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: #f9fafb;
      border-top: 1px solid #e5e7eb;
      
      .time-info {
        color: #6b7280;
        font-size: 14px;
      }
      
      .actions {
        display: flex;
        gap: 12px;
      }
    }
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .transfer-detail {
    .detail-section {
      margin-bottom: 30px;
      
      h3 {
        margin: 0 0 20px 0;
        color: #1f2937;
        font-size: 18px;
        font-weight: 600;
        border-bottom: 2px solid #e5e7eb;
        padding-bottom: 10px;
      }
      
      .info-item {
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        
        .label {
          color: #6b7280;
          margin-right: 12px;
          min-width: 80px;
        }
        
        .value {
          color: #1f2937;
          font-weight: 500;
        }
      }
    }
  }
}
</style>