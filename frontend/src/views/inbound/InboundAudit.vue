<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">入库审核</h2>
      <p class="description">对提交的入库单进行审核，确保入库信息的准确性和合规性</p>
    </div>
    
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="入库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入入库单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="入库类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择入库类型"
            clearable
            style="width: 150px"
          >
            <el-option label="采购入库" value="purchase" />
            <el-option label="生产入库" value="production" />
            <el-option label="调拨入库" value="transfer" />
            <el-option label="退货入库" value="return" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="审核状态">
          <el-select
            v-model="searchForm.auditStatus"
            placeholder="请选择审核状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="auditing" />
            <el-option label="审核通过" value="approved" />
            <el-option label="已驳回" value="rejected" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="提交日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 待审核统计 -->
    <el-row :gutter="20" class="audit-stats">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon :size="24"><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ auditStats.pending }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon auditing">
              <el-icon :size="24"><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ auditStats.auditing }}</div>
              <div class="stat-label">审核中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon approved">
              <el-icon :size="24"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ auditStats.approved }}</div>
              <div class="stat-label">今日已审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon rejected">
              <el-icon :size="24"><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ auditStats.rejected }}</div>
              <div class="stat-label">今日驳回</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 审核列表 -->
    <div class="table-wrapper">
      <div class="table-header">
        <div class="table-title">
          <span>待审核列表</span>
          <el-tag type="warning" size="small">共 {{ total }} 条</el-tag>
        </div>
        <div class="table-actions">
          <el-button
            type="success"
            icon="Select"
            :disabled="!selectedRows.length"
            @click="handleBatchApprove"
          >
            批量通过
          </el-button>
          <el-button
            type="danger"
            icon="Close"
            :disabled="!selectedRows.length"
            @click="handleBatchReject"
          >
            批量驳回
          </el-button>
        </div>
      </div>
      
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        
        <el-table-column
          prop="orderNo"
          label="入库单号"
          width="160"
          fixed="left"
        >
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">
              {{ row.orderNo }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="typeName" label="入库类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ row.typeName }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="auditStatus" label="审核状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getAuditStatusTagType(row.auditStatus)" size="small">
              {{ getAuditStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="priority" label="优先级" width="80" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'info'"
              size="small"
            >
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="warehouseName" label="目标仓库" width="120" />
        
        <el-table-column prop="supplierName" label="供应商" width="150" show-overflow-tooltip />
        
        <el-table-column prop="totalQuantity" label="总数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.totalQuantity.toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column prop="totalAmount" label="总金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="submitTime" label="提交时间" width="160" align="center" />
        
        <el-table-column prop="submitter" label="提交人" width="100" />
        
        <el-table-column prop="waitingDays" label="等待天数" width="100" align="center">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.waitingDays > 2 }">
              {{ row.waitingDays }}天
            </span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button
              type="text"
              icon="View"
              @click="handleView(row)"
            >
              查看
            </el-button>
            
            <el-button
              v-if="row.auditStatus === 'pending'"
              type="text"
              icon="Select"
              @click="handleApprove(row)"
              style="color: #67c23a"
            >
              审核
            </el-button>
            
            <el-button
              v-if="row.auditStatus === 'pending'"
              type="text"
              icon="Close"
              @click="handleReject(row)"
              style="color: #f56c6c"
            >
              驳回
            </el-button>
            
            <el-button
              type="text"
              icon="ChatLineRound"
              @click="handleComment(row)"
            >
              留言
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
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
    </div>
    
    <!-- 审核对话框 -->
    <el-dialog
      v-model="auditDialogVisible"
      :title="auditForm.action === 'approve' ? '审核通过' : '审核驳回'"
      width="600px"
    >
      <div v-if="currentRow">
        <!-- 基本信息 -->
        <div class="audit-info">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="入库单号">{{ currentRow.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="入库类型">{{ currentRow.typeName }}</el-descriptions-item>
            <el-descriptions-item label="目标仓库">{{ currentRow.warehouseName }}</el-descriptions-item>
            <el-descriptions-item label="供应商">{{ currentRow.supplierName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="总数量">{{ currentRow.totalQuantity }}</el-descriptions-item>
            <el-descriptions-item label="总金额">¥{{ currentRow.totalAmount.toFixed(2) }}</el-descriptions-item>
          </el-descriptions>
        </div>
        
        <!-- 审核表单 -->
        <el-form ref="auditFormRef" :model="auditForm" :rules="auditRules" label-width="100px">
          <el-form-item v-if="auditForm.action === 'approve'" label="审核意见" prop="opinion">
            <el-input
              v-model="auditForm.opinion"
              type="textarea"
              :rows="3"
              placeholder="请输入审核意见（可选）"
            />
          </el-form-item>
          
          <el-form-item v-if="auditForm.action === 'reject'" label="驳回原因" prop="rejectReason">
            <el-select v-model="auditForm.rejectReason" placeholder="请选择驳回原因" style="width: 100%">
              <el-option label="物料信息不准确" value="material_error" />
              <el-option label="数量不符合要求" value="quantity_error" />
              <el-option label="价格异常" value="price_error" />
              <el-option label="供应商信息错误" value="supplier_error" />
              <el-option label="单据信息不完整" value="incomplete_info" />
              <el-option label="其他原因" value="other" />
            </el-select>
          </el-form-item>
          
          <el-form-item v-if="auditForm.action === 'reject'" label="详细说明" prop="rejectDetail">
            <el-input
              v-model="auditForm.rejectDetail"
              type="textarea"
              :rows="3"
              placeholder="请详细说明驳回原因"
            />
          </el-form-item>
          
          <el-form-item label="审核备注">
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="2"
              placeholder="请输入审核备注（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button
          :type="auditForm.action === 'approve' ? 'success' : 'danger'"
          @click="confirmAudit"
          :loading="auditLoading"
        >
          {{ auditForm.action === 'approve' ? '确认通过' : '确认驳回' }}
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 批量审核对话框 -->
    <el-dialog
      v-model="batchAuditDialogVisible"
      :title="batchAuditForm.action === 'approve' ? '批量审核通过' : '批量审核驳回'"
      width="500px"
    >
      <div>
        <p>您选择了 {{ selectedRows.length }} 条入库单进行{{ batchAuditForm.action === 'approve' ? '通过' : '驳回' }}操作</p>
        
        <el-form ref="batchAuditFormRef" :model="batchAuditForm" label-width="80px" style="margin-top: 20px">
          <el-form-item v-if="batchAuditForm.action === 'reject'" label="驳回原因">
            <el-select v-model="batchAuditForm.rejectReason" placeholder="请选择驳回原因" style="width: 100%">
              <el-option label="物料信息不准确" value="material_error" />
              <el-option label="数量不符合要求" value="quantity_error" />
              <el-option label="价格异常" value="price_error" />
              <el-option label="其他原因" value="other" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="备注">
            <el-input
              v-model="batchAuditForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入审核备注"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="batchAuditDialogVisible = false">取消</el-button>
        <el-button
          :type="batchAuditForm.action === 'approve' ? 'success' : 'danger'"
          @click="confirmBatchAudit"
          :loading="batchAuditLoading"
        >
          确认{{ batchAuditForm.action === 'approve' ? '通过' : '驳回' }}
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 留言对话框 -->
    <el-dialog v-model="commentDialogVisible" title="添加留言" width="500px">
      <el-form :model="commentForm" label-width="80px">
        <el-form-item label="留言内容">
          <el-input
            v-model="commentForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入留言内容"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="commentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitComment" :loading="commentLoading">
          提交留言
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Clock,
  Loading,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'

const router = useRouter()
const tableRef = ref()
const auditFormRef = ref<FormInstance>()
const batchAuditFormRef = ref<FormInstance>()

const loading = ref(false)
const auditDialogVisible = ref(false)
const batchAuditDialogVisible = ref(false)
const commentDialogVisible = ref(false)
const auditLoading = ref(false)
const batchAuditLoading = ref(false)
const commentLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  type: '',
  auditStatus: '',
  dateRange: null as any
})

// 分页参数
const pagination = reactive({
  current: 1,
  size: 20
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const selectedRows = ref([])
const currentRow = ref(null as any)

// 审核统计
const auditStats = reactive({
  pending: 15,
  auditing: 3,
  approved: 28,
  rejected: 2
})

// 审核表单
const auditForm = reactive({
  action: '',
  opinion: '',
  rejectReason: '',
  rejectDetail: '',
  remark: ''
})

const auditRules: FormRules = {
  rejectReason: [{ required: true, message: '请选择驳回原因', trigger: 'change' }],
  rejectDetail: [{ required: true, message: '请输入详细说明', trigger: 'blur' }]
}

// 批量审核表单
const batchAuditForm = reactive({
  action: '',
  rejectReason: '',
  remark: ''
})

// 留言表单
const commentForm = reactive({
  content: ''
})

// 模拟数据
const mockData = computed(() => [
  {
    id: '1',
    orderNo: 'PUR20241218001',
    type: 'purchase',
    typeName: '采购入库',
    auditStatus: 'pending',
    priority: 'high',
    warehouseName: '主仓库',
    supplierName: '北京供应商A',
    totalQuantity: 1500,
    totalAmount: 25600.50,
    submitTime: '2024-12-18 09:30:00',
    submitter: '李四',
    waitingDays: 1
  },
  {
    id: '2',
    orderNo: 'PRD20241218002',
    type: 'production',
    typeName: '生产入库',
    auditStatus: 'auditing',
    priority: 'medium',
    warehouseName: '成品仓',
    supplierName: '-',
    totalQuantity: 800,
    totalAmount: 45200.00,
    submitTime: '2024-12-17 14:20:00',
    submitter: '赵六',
    waitingDays: 2
  },
  {
    id: '3',
    orderNo: 'TRF20241218003',
    type: 'transfer',
    typeName: '调拨入库',
    auditStatus: 'pending',
    priority: 'low',
    warehouseName: '备件仓',
    supplierName: '-',
    totalQuantity: 200,
    totalAmount: 8900.00,
    submitTime: '2024-12-16 11:15:00',
    submitter: '周八',
    waitingDays: 3
  }
])

// 状态标签类型
const getAuditStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    auditing: '',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

// 状态文本
const getAuditStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    auditing: '审核中',
    approved: '审核通过',
    rejected: '已驳回'
  }
  return texts[status] || status
}

// 类型标签类型
const getTypeTagType = (type: string) => {
  const types: Record<string, string> = {
    purchase: '',
    production: 'success',
    transfer: 'warning',
    return: 'danger'
  }
  return types[type] || ''
}

// 优先级文本
const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[priority] || priority
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    let filteredData = [...mockData.value]
    
    if (searchForm.orderNo) {
      filteredData = filteredData.filter(item => 
        item.orderNo.toLowerCase().includes(searchForm.orderNo.toLowerCase())
      )
    }
    
    if (searchForm.type) {
      filteredData = filteredData.filter(item => item.type === searchForm.type)
    }
    
    if (searchForm.auditStatus) {
      filteredData = filteredData.filter(item => item.auditStatus === searchForm.auditStatus)
    }
    
    total.value = filteredData.length
    
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    tableData.value = filteredData.slice(start, end)
  } catch (error) {
    ElMessage.error('数据加载失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = key === 'dateRange' ? null : ''
  })
  pagination.current = 1
  loadData()
}

// 查看
const handleView = (row: any) => {
  router.push(`/inbound/view/${row.id}`)
}

// 审核通过
const handleApprove = (row: any) => {
  currentRow.value = row
  auditForm.action = 'approve'
  resetAuditForm()
  auditDialogVisible.value = true
}

// 审核驳回
const handleReject = (row: any) => {
  currentRow.value = row
  auditForm.action = 'reject'
  resetAuditForm()
  auditDialogVisible.value = true
}

// 留言
const handleComment = (row: any) => {
  currentRow.value = row
  commentForm.content = ''
  commentDialogVisible.value = true
}

// 选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
  loadData()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadData()
}

// 批量通过
const handleBatchApprove = () => {
  batchAuditForm.action = 'approve'
  batchAuditForm.rejectReason = ''
  batchAuditForm.remark = ''
  batchAuditDialogVisible.value = true
}

// 批量驳回
const handleBatchReject = () => {
  batchAuditForm.action = 'reject'
  batchAuditForm.rejectReason = ''
  batchAuditForm.remark = ''
  batchAuditDialogVisible.value = true
}

// 重置审核表单
const resetAuditForm = () => {
  auditForm.opinion = ''
  auditForm.rejectReason = ''
  auditForm.rejectDetail = ''
  auditForm.remark = ''
}

// 确认审核
const confirmAudit = async () => {
  if (!auditFormRef.value) return
  
  try {
    await auditFormRef.value.validate()
    auditLoading.value = true
    
    // 模拟审核API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(`审核${auditForm.action === 'approve' ? '通过' : '驳回'}成功`)
    auditDialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('审核失败:', error)
  } finally {
    auditLoading.value = false
  }
}

// 确认批量审核
const confirmBatchAudit = async () => {
  batchAuditLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(`批量${batchAuditForm.action === 'approve' ? '通过' : '驳回'}成功`)
    batchAuditDialogVisible.value = false
    selectedRows.value = []
    loadData()
  } catch (error) {
    ElMessage.error('批量审核失败')
  } finally {
    batchAuditLoading.value = false
  }
}

// 提交留言
const submitComment = async () => {
  if (!commentForm.content.trim()) {
    ElMessage.warning('请输入留言内容')
    return
  }
  
  commentLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('留言提交成功')
    commentDialogVisible.value = false
  } catch (error) {
    ElMessage.error('留言提交失败')
  } finally {
    commentLoading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.audit-stats {
  margin-bottom: $spacing-lg;
  
  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      
      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: $spacing-md;
        
        &.pending {
          background-color: #fef0e8;
          color: #e6a23c;
        }
        
        &.auditing {
          background-color: #e8f4fd;
          color: #409eff;
        }
        
        &.approved {
          background-color: #e8f8f0;
          color: #67c23a;
        }
        
        &.rejected {
          background-color: #fde8e8;
          color: #f56c6c;
        }
      }
      
      .stat-info {
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: $text-primary;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: $font-size-sm;
          color: $text-secondary;
        }
      }
    }
  }
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-md;
  
  .table-title {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: $font-size-lg;
    font-weight: 500;
    color: $text-primary;
  }
  
  .table-actions {
    display: flex;
    gap: $spacing-sm;
  }
}

.text-danger {
  color: #f56c6c;
}

.audit-info {
  margin-bottom: $spacing-lg;
  
  h4 {
    margin-bottom: $spacing-md;
    color: $text-primary;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .audit-stats .el-col {
    margin-bottom: $spacing-md;
  }
  
  .table-header {
    flex-direction: column;
    align-items: stretch;
    gap: $spacing-sm;
    
    .table-actions {
      justify-content: center;
      flex-wrap: wrap;
    }
  }
}
</style>