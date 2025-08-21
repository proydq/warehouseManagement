<template>
  <div class="transfer-audit">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">调拨审批</h1>
        <p class="page-description">调拨申请的审批和管理</p>
      </div>
      <div class="header-actions">
        <el-button @click="handleBatchApprove" :disabled="selectedTransfers.length === 0">
          <el-icon><CircleCheck /></el-icon>
          批量通过 ({{ selectedTransfers.length }})
        </el-button>
        <el-button type="danger" @click="handleBatchReject" :disabled="selectedTransfers.length === 0">
          <el-icon><CircleClose /></el-icon>
          批量驳回 ({{ selectedTransfers.length }})
        </el-button>
      </div>
    </div>

    <!-- 审批统计 -->
    <div class="audit-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ auditStats.pending }}</div>
              <div class="stat-label">待我审批</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-icon urgent">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ auditStats.urgent }}</div>
              <div class="stat-label">紧急待审</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-icon approved">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ auditStats.approved }}</div>
              <div class="stat-label">今日通过</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-icon rejected">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ auditStats.rejected }}</div>
              <div class="stat-label">今日驳回</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 快速筛选 -->
    <div class="quick-filters">
      <el-radio-group v-model="currentFilter" @change="handleFilterChange">
        <el-radio-button label="all">全部 ({{ getTotalCount() }})</el-radio-button>
        <el-radio-button label="pending">待审批 ({{ getPendingCount() }})</el-radio-button>
        <el-radio-button label="urgent">紧急 ({{ getUrgentCount() }})</el-radio-button>
        <el-radio-button label="high_value">高价值 ({{ getHighValueCount() }})</el-radio-button>
        <el-radio-button label="overdue">超时 ({{ getOverdueCount() }})</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="调拨单号">
          <el-input v-model="searchForm.transferNo" placeholder="请输入调拨单号" clearable />
        </el-form-item>
        <el-form-item label="申请人">
          <el-input v-model="searchForm.applicant" placeholder="请输入申请人" clearable />
        </el-form-item>
        <el-form-item label="调拨类型">
          <el-select v-model="searchForm.transferType" placeholder="请选择调拨类型" clearable>
            <el-option label="仓库间调拨" value="warehouse" />
            <el-option label="紧急调拨" value="emergency" />
            <el-option label="补货调拨" value="replenishment" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择优先级" clearable>
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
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

    <!-- 审批列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>审批列表</span>
          <div>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table 
        :data="filteredTransferList" 
        style="width: 100%" 
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="transferNo" label="调拨单号" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">
              {{ row.transferNo }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="transferType" label="调拨类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTransferTypeTagType(row.transferType)" size="small">
              {{ getTransferTypeText(row.transferType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityTagType(row.priority)" size="small">
              {{ getPriorityText(row.priority) }}
              <el-icon v-if="row.priority === 'urgent'" style="margin-left: 4px;"><Warning /></el-icon>
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fromWarehouse" label="调出仓库" width="120" />
        <el-table-column prop="toWarehouse" label="调入仓库" width="120" />
        <el-table-column prop="totalValue" label="总价值" width="120" align="right">
          <template #default="{ row }">
            <span :class="{ 'high-value': row.totalValue > 50000 }">
              ¥{{ row.totalValue.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="createTime" label="申请时间" width="120" />
        <el-table-column prop="waitingTime" label="待审时间" width="100">
          <template #default="{ row }">
            <span :class="{ 'overdue': isOverdue(row) }">
              {{ getWaitingTime(row) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="currentStep" label="当前审批步骤" width="150">
          <template #default="{ row }">
            <div class="approval-step">
              <el-tag size="small">{{ row.currentStep }}</el-tag>
              <div class="step-info">{{ row.nextApprover }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelTagType(row.riskLevel)" size="small">
              {{ getRiskLevelText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="success" @click="handleQuickApprove(row)">
              <el-icon><CircleCheck /></el-icon>
              通过
            </el-button>
            <el-button link type="danger" @click="handleQuickReject(row)">
              <el-icon><CircleClose /></el-icon>
              驳回
            </el-button>
            <el-button link type="primary" @click="handleDetailedAudit(row)">
              <el-icon><View /></el-icon>
              详细审批
            </el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <!-- 详细审批对话框 -->
    <el-dialog
      v-model="auditDialogVisible"
      title="详细审批"
      width="1200px"
      :close-on-click-modal="false"
    >
      <div v-if="currentTransfer" class="audit-detail">
        <!-- 基本信息 -->
        <el-card title="基本信息" class="info-card">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调拨单号:</span>
                <span class="value">{{ currentTransfer.transferNo }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">申请人:</span>
                <span class="value">{{ currentTransfer.applicant }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">申请时间:</span>
                <span class="value">{{ currentTransfer.createTime }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">调拨类型:</span>
                <el-tag :type="getTransferTypeTagType(currentTransfer.transferType)" size="small">
                  {{ getTransferTypeText(currentTransfer.transferType) }}
                </el-tag>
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
            <el-col :span="8">
              <div class="info-item">
                <span class="label">总价值:</span>
                <span class="value">¥{{ currentTransfer.totalValue.toLocaleString() }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 审批流程 -->
        <el-card title="审批流程" class="process-card">
          <el-steps :active="currentTransfer.currentStepIndex" finish-status="success">
            <el-step
              v-for="(step, index) in currentTransfer.approvalProcess"
              :key="index"
              :title="step.stepName"
              :description="step.approver"
              :status="getStepStatus(step, index)"
            >
              <template #icon>
                <el-icon v-if="step.status === 'approved'"><CircleCheck /></el-icon>
                <el-icon v-else-if="step.status === 'rejected'"><CircleClose /></el-icon>
                <el-icon v-else-if="step.status === 'pending'"><Clock /></el-icon>
              </template>
            </el-step>
          </el-steps>
        </el-card>

        <!-- 风险评估 -->
        <el-card title="风险评估" class="risk-card">
          <div class="risk-assessment">
            <div class="risk-item">
              <span class="risk-label">库存风险:</span>
              <el-tag :type="currentTransfer.stockRisk > 0.7 ? 'danger' : currentTransfer.stockRisk > 0.4 ? 'warning' : 'success'" size="small">
                {{ (currentTransfer.stockRisk * 100).toFixed(0) }}%
              </el-tag>
              <span class="risk-desc">调出仓库库存充足度</span>
            </div>
            <div class="risk-item">
              <span class="risk-label">价值风险:</span>
              <el-tag :type="currentTransfer.valueRisk > 0.8 ? 'danger' : currentTransfer.valueRisk > 0.5 ? 'warning' : 'success'" size="small">
                {{ (currentTransfer.valueRisk * 100).toFixed(0) }}%
              </el-tag>
              <span class="risk-desc">高价值物料调拨风险</span>
            </div>
            <div class="risk-item">
              <span class="risk-label">操作风险:</span>
              <el-tag :type="currentTransfer.operationRisk > 0.6 ? 'danger' : currentTransfer.operationRisk > 0.3 ? 'warning' : 'success'" size="small">
                {{ (currentTransfer.operationRisk * 100).toFixed(0) }}%
              </el-tag>
              <span class="risk-desc">跨仓库操作复杂度</span>
            </div>
          </div>
        </el-card>

        <!-- 审批意见 -->
        <el-card title="审批意见" class="opinion-card">
          <el-form :model="auditForm" ref="auditFormRef" label-width="100px">
            <el-form-item label="审批结果" required>
              <el-radio-group v-model="auditForm.result">
                <el-radio label="approve">通过</el-radio>
                <el-radio label="reject">驳回</el-radio>
                <el-radio label="return">退回修改</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="审批意见" required>
              <el-input
                v-model="auditForm.opinion"
                type="textarea"
                :rows="4"
                placeholder="请输入审批意见..."
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
            <el-form-item v-if="auditForm.result === 'approve'" label="条件">
              <el-checkbox-group v-model="auditForm.conditions">
                <el-checkbox label="urgent_delivery">加急处理</el-checkbox>
                <el-checkbox label="quality_check">加强质检</el-checkbox>
                <el-checkbox label="insurance">货物保险</el-checkbox>
                <el-checkbox label="photo_proof">拍照确认</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitAudit" :loading="auditLoading">
            提交审批
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  CircleCheck,
  CircleClose,
  Clock,
  Warning,
  Search,
  RefreshRight,
  Refresh,
  View
} from '@element-plus/icons-vue'

// 表单引用
const auditFormRef = ref<FormInstance>()

// 响应式数据
const loading = ref(false)
const auditLoading = ref(false)
const auditDialogVisible = ref(false)
const currentFilter = ref('all')

// 审批统计
const auditStats = reactive({
  pending: 12,
  urgent: 3,
  approved: 8,
  rejected: 2
})

// 查询表单
const searchForm = reactive({
  transferNo: '',
  applicant: '',
  transferType: '',
  priority: ''
})

// 审批表单
const auditForm = reactive({
  result: 'approve',
  opinion: '',
  conditions: []
})

// 选中的调拨单
const selectedTransfers = ref([])

// 当前审批的调拨单
const currentTransfer = ref<any>(null)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 调拨单列表
const transferList = ref([
  {
    id: '1',
    transferNo: 'TF20240118001',
    transferType: 'emergency',
    priority: 'urgent',
    fromWarehouse: '主仓库',
    toWarehouse: '分拣仓',
    totalValue: 85600,
    applicant: '张三',
    createTime: '2024-01-18 09:30',
    waitingHours: 8,
    currentStep: '部门经理审批',
    nextApprover: '李经理',
    currentStepIndex: 1,
    riskLevel: 'high',
    stockRisk: 0.3,
    valueRisk: 0.9,
    operationRisk: 0.6,
    approvalProcess: [
      { stepName: '申请提交', approver: '张三', status: 'approved', time: '2024-01-18 09:30' },
      { stepName: '部门经理审批', approver: '李经理', status: 'pending', time: '' },
      { stepName: '仓库主管审批', approver: '王主管', status: 'waiting', time: '' },
      { stepName: '财务审批', approver: '财务部', status: 'waiting', time: '' }
    ]
  },
  {
    id: '2',
    transferNo: 'TF20240118002',
    transferType: 'warehouse',
    priority: 'high',
    fromWarehouse: '主仓库',
    toWarehouse: '冷库',
    totalValue: 32400,
    applicant: '李四',
    createTime: '2024-01-18 10:15',
    waitingHours: 6,
    currentStep: '仓库主管审批',
    nextApprover: '王主管',
    currentStepIndex: 2,
    riskLevel: 'medium',
    stockRisk: 0.2,
    valueRisk: 0.4,
    operationRisk: 0.5,
    approvalProcess: [
      { stepName: '申请提交', approver: '李四', status: 'approved', time: '2024-01-18 10:15' },
      { stepName: '部门经理审批', approver: '李经理', status: 'approved', time: '2024-01-18 11:00' },
      { stepName: '仓库主管审批', approver: '王主管', status: 'pending', time: '' }
    ]
  }
])

// 过滤后的列表
const filteredTransferList = computed(() => {
  let filtered = transferList.value

  switch (currentFilter.value) {
    case 'pending':
      filtered = filtered.filter(t => t.currentStepIndex < t.approvalProcess.length - 1)
      break
    case 'urgent':
      filtered = filtered.filter(t => t.priority === 'urgent')
      break
    case 'high_value':
      filtered = filtered.filter(t => t.totalValue > 50000)
      break
    case 'overdue':
      filtered = filtered.filter(t => t.waitingHours > 24)
      break
  }

  return filtered
})

// 获取各种数量
const getTotalCount = () => transferList.value.length
const getPendingCount = () => transferList.value.filter(t => t.currentStepIndex < t.approvalProcess.length - 1).length
const getUrgentCount = () => transferList.value.filter(t => t.priority === 'urgent').length
const getHighValueCount = () => transferList.value.filter(t => t.totalValue > 50000).length
const getOverdueCount = () => transferList.value.filter(t => t.waitingHours > 24).length

// 获取调拨类型文本和标签
const getTransferTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    warehouse: '仓库间调拨',
    emergency: '紧急调拨',
    replenishment: '补货调拨'
  }
  return typeMap[type] || type
}

const getTransferTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    warehouse: 'primary',
    emergency: 'danger',
    replenishment: 'warning'
  }
  return typeMap[type] || ''
}

// 获取优先级文本和标签
const getPriorityText = (priority: string) => {
  const priorityMap: Record<string, string> = {
    urgent: '紧急',
    high: '高',
    medium: '中',
    low: '低'
  }
  return priorityMap[priority] || priority
}

const getPriorityTagType = (priority: string) => {
  const typeMap: Record<string, string> = {
    urgent: 'danger',
    high: 'warning',
    medium: 'primary',
    low: 'info'
  }
  return typeMap[priority] || ''
}

// 获取风险等级文本和标签
const getRiskLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return levelMap[level] || level
}

const getRiskLevelTagType = (level: string) => {
  const typeMap: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return typeMap[level] || ''
}

// 获取等待时间
const getWaitingTime = (transfer: any) => {
  const hours = transfer.waitingHours
  if (hours < 24) {
    return `${hours}小时`
  } else {
    return `${Math.floor(hours / 24)}天`
  }
}

// 判断是否超时
const isOverdue = (transfer: any) => {
  return transfer.waitingHours > 24
}

// 获取步骤状态
const getStepStatus = (step: any, index: number) => {
  if (step.status === 'approved') return 'finish'
  if (step.status === 'rejected') return 'error'
  if (step.status === 'pending') return 'process'
  return 'wait'
}

// 筛选变更
const handleFilterChange = () => {
  pagination.currentPage = 1
  loadData()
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
    applicant: '',
    transferType: '',
    priority: ''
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
    pagination.total = filteredTransferList.value.length
    loading.value = false
  }, 500)
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedTransfers.value = selection
}

// 查看详情
const viewDetail = (transfer: any) => {
  currentTransfer.value = transfer
  auditDialogVisible.value = true
}

// 快速通过
const handleQuickApprove = (transfer: any) => {
  ElMessageBox.confirm('确定要通过此调拨申请吗？', '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    ElMessage.success('审批通过')
  })
}

// 快速驳回
const handleQuickReject = (transfer: any) => {
  ElMessageBox.prompt('请输入驳回原因:', '驳回调拨申请', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputValidator: (value) => {
      return value && value.length > 0
    },
    inputErrorMessage: '驳回原因不能为空'
  }).then(({ value }) => {
    ElMessage.success('调拨申请已驳回')
  })
}

// 详细审批
const handleDetailedAudit = (transfer: any) => {
  currentTransfer.value = transfer
  auditDialogVisible.value = true
}

// 批量通过
const handleBatchApprove = () => {
  ElMessageBox.confirm(`确定要批量通过 ${selectedTransfers.value.length} 个调拨申请吗？`, '批量操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    ElMessage.success(`已批量通过 ${selectedTransfers.value.length} 个调拨申请`)
    selectedTransfers.value = []
  })
}

// 批量驳回
const handleBatchReject = () => {
  ElMessageBox.prompt('请输入批量驳回原因:', '批量驳回', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputValidator: (value) => {
      return value && value.length > 0
    },
    inputErrorMessage: '驳回原因不能为空'
  }).then(({ value }) => {
    ElMessage.success(`已批量驳回 ${selectedTransfers.value.length} 个调拨申请`)
    selectedTransfers.value = []
  })
}

// 提交审批
const handleSubmitAudit = () => {
  if (!auditForm.opinion) {
    ElMessage.warning('请输入审批意见')
    return
  }

  auditLoading.value = true
  setTimeout(() => {
    auditLoading.value = false
    auditDialogVisible.value = false
    ElMessage.success('审批提交成功')
    
    // 重置表单
    Object.assign(auditForm, {
      result: 'approve',
      opinion: '',
      conditions: []
    })
  }, 1500)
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

.transfer-audit {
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

  .audit-stats {
    margin-bottom: 20px;
    
    .stat-item {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      
      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        
        &.pending {
          background: #fef3c7;
          color: #d97706;
        }
        
        &.urgent {
          background: #fee2e2;
          color: #dc2626;
        }
        
        &.approved {
          background: #dcfce7;
          color: #16a34a;
        }
        
        &.rejected {
          background: #fee2e2;
          color: #dc2626;
        }
        
        .el-icon {
          font-size: 24px;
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

  .quick-filters {
    margin-bottom: 20px;
  }

  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .high-value {
    color: #dc2626;
    font-weight: 600;
  }

  .overdue {
    color: #dc2626;
    font-weight: 600;
  }

  .approval-step {
    .step-info {
      font-size: 12px;
      color: #6b7280;
      margin-top: 4px;
    }
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .audit-detail {
    .info-card,
    .process-card,
    .risk-card,
    .opinion-card {
      margin-bottom: 20px;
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

    .risk-assessment {
      .risk-item {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        
        .risk-label {
          min-width: 80px;
          color: #374151;
          font-weight: 500;
        }
        
        .risk-desc {
          color: #6b7280;
          font-size: 14px;
        }
      }
    }
  }
}
</style>