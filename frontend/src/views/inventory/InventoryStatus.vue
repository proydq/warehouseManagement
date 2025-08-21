<template>
  <div class="inventory-status-container">
    <!-- 状态管理卡片 -->
    <el-card class="status-management-card">
      <div class="status-header">
        <h4>库存状态管理</h4>
        <div class="header-actions">
          <el-button type="primary" @click="batchTransferDialogVisible = true" :icon="RefreshRight">
            批量状态转换
          </el-button>
          <el-button type="success" @click="transferDialogVisible = true" :icon="Switch">
            状态转换
          </el-button>
        </div>
      </div>

      <!-- 状态统计概览 -->
      <div class="status-overview">
        <el-row :gutter="20">
          <el-col :span="6" v-for="stat in statusStatistics" :key="stat.status">
            <div class="status-stat-item" :class="`status-${stat.status}`">
              <div class="stat-icon">
                <el-icon :size="24">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stat.count.toLocaleString() }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-amount">¥{{ stat.amount.toLocaleString() }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="物料编码">
          <el-input
            v-model="searchForm.materialCode"
            placeholder="请输入物料编码"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="物料名称">
          <el-input
            v-model="searchForm.materialName"
            placeholder="请输入物料名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="当前状态">
          <el-select v-model="searchForm.currentStatus" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="正常" value="normal" />
            <el-option label="冻结" value="frozen" />
            <el-option label="待检" value="pending" />
            <el-option label="不合格" value="rejected" />
            <el-option label="过期" value="expired" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouseId" placeholder="全部仓库" clearable style="width: 120px">
            <el-option label="主仓库" value="1" />
            <el-option label="原料仓" value="2" />
            <el-option label="成品仓" value="3" />
            <el-option label="备件仓" value="4" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">查询</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 库存状态列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <h4>库存状态明细</h4>
        <div class="table-actions">
          <el-button type="warning" @click="handleExport" :icon="Download">
            导出数据
          </el-button>
        </div>
      </div>

      <el-table 
        :data="inventoryData" 
        v-loading="loading" 
        border 
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="materialCode" label="物料编码" width="120" fixed="left" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        <el-table-column prop="locationCode" label="库位" width="120" />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        
        <el-table-column prop="quantity" label="库存数量" width="120" align="right">
          <template #default="{ row }">
            {{ row.quantity.toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column prop="currentStatus" label="当前状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.currentStatus)" size="small">
              {{ getStatusName(row.currentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="statusDuration" label="状态持续时间" width="140" align="center">
          <template #default="{ row }">
            <span :class="getDurationClass(row.statusDuration)">
              {{ row.statusDuration }}天
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="lastTransferTime" label="最后转换时间" width="160" />
        
        <el-table-column prop="totalValue" label="库存价值" width="120" align="right">
          <template #default="{ row }">
            ¥{{ (row.quantity * row.unitPrice).toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleTransfer(row)">状态转换</el-button>
            <el-button type="info" link @click="handleViewHistory(row)">转换记录</el-button>
            <el-button type="warning" link @click="handleViewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100, 200]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 状态转换对话框 -->
    <el-dialog v-model="transferDialogVisible" title="库存状态转换" width="600px">
      <el-form :model="transferForm" :rules="transferRules" ref="transferFormRef" label-width="120px">
        <el-form-item label="物料信息" v-if="currentRecord">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="物料编码">{{ currentRecord.materialCode }}</el-descriptions-item>
            <el-descriptions-item label="物料名称">{{ currentRecord.materialName }}</el-descriptions-item>
            <el-descriptions-item label="当前状态">
              <el-tag :type="getStatusTagType(currentRecord.currentStatus)">
                {{ getStatusName(currentRecord.currentStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="库存数量">{{ currentRecord.quantity }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>
        
        <el-form-item label="目标状态" prop="targetStatus">
          <el-select v-model="transferForm.targetStatus" placeholder="请选择目标状态" style="width: 100%">
            <el-option 
              v-for="status in getAvailableStatuses(currentRecord?.currentStatus)" 
              :key="status.value" 
              :label="status.label" 
              :value="status.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="转换数量" prop="transferQuantity">
          <el-input-number 
            v-model="transferForm.transferQuantity" 
            :min="1" 
            :max="currentRecord?.quantity"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="转换原因" prop="reason">
          <el-select v-model="transferForm.reason" placeholder="请选择转换原因" style="width: 100%">
            <el-option label="质检合格" value="quality_pass" />
            <el-option label="质检不合格" value="quality_fail" />
            <el-option label="冻结解除" value="unfreeze" />
            <el-option label="库存冻结" value="freeze" />
            <el-option label="过期处理" value="expired" />
            <el-option label="人工调整" value="manual" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="转换说明" prop="description">
          <el-input 
            type="textarea" 
            v-model="transferForm.description" 
            :rows="3"
            placeholder="请输入转换说明"
          />
        </el-form-item>
        
        <el-form-item label="需要审批" v-if="needApproval">
          <el-switch v-model="transferForm.needApproval" />
          <span class="form-tip">高价值物料或特殊状态转换需要审批</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="transferDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitTransfer" :loading="transferLoading">
          {{ transferForm.needApproval ? '提交审批' : '立即转换' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量转换对话框 -->
    <el-dialog v-model="batchTransferDialogVisible" title="批量状态转换" width="700px">
      <div class="batch-transfer-content">
        <el-alert
          title="批量转换说明"
          description="您已选择了 {{ selectedRecords.length }} 条记录进行批量状态转换"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />

        <el-form :model="batchTransferForm" :rules="batchTransferRules" ref="batchTransferFormRef" label-width="120px">
          <el-form-item label="目标状态" prop="targetStatus">
            <el-select v-model="batchTransferForm.targetStatus" placeholder="请选择目标状态" style="width: 100%">
              <el-option label="正常" value="normal" />
              <el-option label="冻结" value="frozen" />
              <el-option label="待检" value="pending" />
              <el-option label="不合格" value="rejected" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="转换原因" prop="reason">
            <el-select v-model="batchTransferForm.reason" placeholder="请选择转换原因" style="width: 100%">
              <el-option label="批量质检合格" value="batch_quality_pass" />
              <el-option label="批量质检不合格" value="batch_quality_fail" />
              <el-option label="批量冻结解除" value="batch_unfreeze" />
              <el-option label="批量库存冻结" value="batch_freeze" />
              <el-option label="批量人工调整" value="batch_manual" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="转换说明" prop="description">
            <el-input 
              type="textarea" 
              v-model="batchTransferForm.description" 
              :rows="3"
              placeholder="请输入批量转换说明"
            />
          </el-form-item>
        </el-form>

        <div class="selected-records">
          <h4>选中的记录：</h4>
          <el-table :data="selectedRecords" border size="small" max-height="200">
            <el-table-column prop="materialCode" label="物料编码" width="120" />
            <el-table-column prop="materialName" label="物料名称" show-overflow-tooltip />
            <el-table-column prop="currentStatus" label="当前状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.currentStatus)" size="small">
                  {{ getStatusName(row.currentStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80" align="right" />
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="batchTransferDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitBatchTransfer" :loading="batchTransferLoading">
          批量转换
        </el-button>
      </template>
    </el-dialog>

    <!-- 转换记录对话框 -->
    <el-dialog v-model="historyDialogVisible" title="状态转换记录" width="800px">
      <div v-if="currentRecord">
        <el-descriptions :column="3" border style="margin-bottom: 20px">
          <el-descriptions-item label="物料编码">{{ currentRecord.materialCode }}</el-descriptions-item>
          <el-descriptions-item label="物料名称">{{ currentRecord.materialName }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusTagType(currentRecord.currentStatus)">
              {{ getStatusName(currentRecord.currentStatus) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-timeline>
          <el-timeline-item
            v-for="(record, index) in transferHistory"
            :key="index"
            :timestamp="record.transferTime"
            :type="getHistoryType(record.type)"
            placement="top"
          >
            <div class="history-content">
              <div class="history-title">
                {{ getStatusName(record.fromStatus) }} → {{ getStatusName(record.toStatus) }}
              </div>
              <div class="history-description">
                <p><strong>转换数量：</strong>{{ record.quantity }}</p>
                <p><strong>转换原因：</strong>{{ getReasonName(record.reason) }}</p>
                <p><strong>转换说明：</strong>{{ record.description }}</p>
                <p><strong>操作人员：</strong>{{ record.operator }}</p>
                <p v-if="record.approver"><strong>审批人员：</strong>{{ record.approver }}</p>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-dialog>

    <!-- 待审批转换列表 -->
    <el-card v-if="pendingApprovals.length > 0" class="approval-card">
      <div class="card-header">
        <h4>待审批转换申请</h4>
        <el-badge :value="pendingApprovals.length" type="warning">
          <el-button type="warning" @click="showApprovalDialog = true" :icon="Warning">
            待审批
          </el-button>
        </el-badge>
      </div>

      <el-table :data="pendingApprovals" border size="small">
        <el-table-column prop="applyNo" label="申请单号" width="140" />
        <el-table-column prop="materialName" label="物料名称" show-overflow-tooltip />
        <el-table-column prop="fromStatus" label="原状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.fromStatus)" size="small">
              {{ getStatusName(row.fromStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="toStatus" label="目标状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.toStatus)" size="small">
              {{ getStatusName(row.toStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="160" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button type="success" link @click="handleApprove(row)">通过</el-button>
            <el-button type="danger" link @click="handleReject(row)">驳回</el-button>
            <el-button type="info" link @click="handleViewApproval(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Refresh,
  Download,
  RefreshRight,
  Switch,
  Warning,
  CircleCheck,
  Lock,
  QuestionFilled,
  Close
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const transferLoading = ref(false)
const batchTransferLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const transferDialogVisible = ref(false)
const batchTransferDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const showApprovalDialog = ref(false)

const currentRecord = ref<any>(null)
const selectedRecords = ref<any[]>([])
const transferFormRef = ref()
const batchTransferFormRef = ref()

// 搜索表单
const searchForm = reactive({
  materialCode: '',
  materialName: '',
  currentStatus: '',
  warehouseId: ''
})

// 状态统计
const statusStatistics = ref([
  {
    status: 'normal',
    label: '正常库存',
    count: 15680,
    amount: 2890000,
    icon: 'CircleCheck'
  },
  {
    status: 'frozen',
    label: '冻结库存',
    count: 520,
    amount: 186000,
    icon: 'Lock'
  },
  {
    status: 'pending',
    label: '待检库存',
    count: 280,
    amount: 95000,
    icon: 'QuestionFilled'
  },
  {
    status: 'rejected',
    label: '不合格库存',
    count: 65,
    amount: 18000,
    icon: 'Close'
  }
])

// 转换表单
const transferForm = reactive({
  targetStatus: '',
  transferQuantity: 0,
  reason: '',
  description: '',
  needApproval: false
})

const transferRules = {
  targetStatus: [{ required: true, message: '请选择目标状态', trigger: 'change' }],
  transferQuantity: [{ required: true, message: '请输入转换数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择转换原因', trigger: 'change' }],
  description: [{ required: true, message: '请输入转换说明', trigger: 'blur' }]
}

// 批量转换表单
const batchTransferForm = reactive({
  targetStatus: '',
  reason: '',
  description: ''
})

const batchTransferRules = {
  targetStatus: [{ required: true, message: '请选择目标状态', trigger: 'change' }],
  reason: [{ required: true, message: '请选择转换原因', trigger: 'change' }],
  description: [{ required: true, message: '请输入转换说明', trigger: 'blur' }]
}

// 库存状态数据
const inventoryData = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    warehouseName: '主仓库',
    locationCode: 'A01-01-01',
    batchNo: 'BATCH001',
    quantity: 850,
    currentStatus: 'normal',
    statusDuration: 15,
    lastTransferTime: '2024-01-03 09:30:00',
    unitPrice: 2800
  },
  {
    id: '2',
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    warehouseName: '成品仓',
    locationCode: 'C01-05-08',
    batchNo: 'BATCH002',
    quantity: 1200,
    currentStatus: 'frozen',
    statusDuration: 5,
    lastTransferTime: '2024-01-13 14:20:00',
    unitPrice: 12.5
  },
  {
    id: '3',
    materialCode: 'MAT003',
    materialName: '包装纸箱',
    warehouseName: '原料仓',
    locationCode: 'B02-03-05',
    batchNo: 'BATCH003',
    quantity: 500,
    currentStatus: 'pending',
    statusDuration: 2,
    lastTransferTime: '2024-01-16 11:45:00',
    unitPrice: 3.2
  },
  {
    id: '4',
    materialCode: 'MAT004',
    materialName: '精密轴承',
    warehouseName: '备件仓',
    locationCode: 'D01-02-03',
    batchNo: 'BATCH004',
    quantity: 80,
    currentStatus: 'rejected',
    statusDuration: 8,
    lastTransferTime: '2024-01-10 16:15:00',
    unitPrice: 580
  },
  {
    id: '5',
    materialCode: 'MAT005',
    materialName: '塑料颗粒',
    warehouseName: '原料仓',
    locationCode: 'B01-04-02',
    batchNo: 'BATCH005',
    quantity: 1500,
    currentStatus: 'normal',
    statusDuration: 30,
    lastTransferTime: '2023-12-19 10:20:00',
    unitPrice: 8.5
  }
])

// 转换记录
const transferHistory = ref([
  {
    transferTime: '2024-01-03 09:30:00',
    fromStatus: 'pending',
    toStatus: 'normal',
    quantity: 850,
    reason: 'quality_pass',
    description: '质检合格，转为正常库存',
    operator: '张三',
    approver: '李经理',
    type: 'success'
  },
  {
    transferTime: '2023-12-28 15:20:00',
    fromStatus: 'normal',
    toStatus: 'pending',
    quantity: 850,
    reason: 'quality_check',
    description: '定期质检，转为待检状态',
    operator: '王五',
    approver: null,
    type: 'info'
  }
])

// 待审批列表
const pendingApprovals = ref([
  {
    id: '1',
    applyNo: 'ST202401180001',
    materialCode: 'MAT006',
    materialName: '高精度传感器',
    fromStatus: 'rejected',
    toStatus: 'normal',
    quantity: 50,
    applyTime: '2024-01-18 10:30:00',
    applicant: '赵六',
    reason: '重新检测合格'
  },
  {
    id: '2',
    applyNo: 'ST202401180002',
    materialCode: 'MAT007',
    materialName: '特殊合金材料',
    fromStatus: 'frozen',
    toStatus: 'normal',
    quantity: 200,
    applyTime: '2024-01-18 14:15:00',
    applicant: '钱七',
    reason: '解除冻结申请'
  }
])

// 计算属性
const needApproval = computed(() => {
  if (!currentRecord.value) return false
  // 高价值物料或特殊状态转换需要审批
  const highValue = currentRecord.value.quantity * currentRecord.value.unitPrice > 100000
  const specialTransfer = currentRecord.value.currentStatus === 'rejected' && transferForm.targetStatus === 'normal'
  return highValue || specialTransfer
})

// 方法
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    total.value = inventoryData.value.length
    ElMessage.success('查询完成')
  }, 800)
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('库存状态数据导出成功')
}

const handleSelectionChange = (selection: any[]) => {
  selectedRecords.value = selection
}

const handleTransfer = (row: any) => {
  currentRecord.value = row
  transferForm.targetStatus = ''
  transferForm.transferQuantity = row.quantity
  transferForm.reason = ''
  transferForm.description = ''
  transferForm.needApproval = false
  transferDialogVisible.value = true
}

const handleSubmitTransfer = () => {
  transferFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      transferLoading.value = true
      
      setTimeout(() => {
        transferLoading.value = false
        transferDialogVisible.value = false
        
        if (transferForm.needApproval) {
          ElMessage.success('转换申请已提交，等待审批')
          // 添加到待审批列表
          pendingApprovals.value.push({
            id: Date.now().toString(),
            applyNo: `ST${Date.now()}`,
            materialCode: currentRecord.value.materialCode,
            materialName: currentRecord.value.materialName,
            fromStatus: currentRecord.value.currentStatus,
            toStatus: transferForm.targetStatus,
            quantity: transferForm.transferQuantity,
            applyTime: new Date().toLocaleString(),
            applicant: '当前用户',
            reason: transferForm.description
          })
        } else {
          ElMessage.success('状态转换完成')
          // 更新记录状态
          currentRecord.value.currentStatus = transferForm.targetStatus
          currentRecord.value.lastTransferTime = new Date().toLocaleString()
          currentRecord.value.statusDuration = 0
        }
      }, 1000)
    }
  })
}

const handleSubmitBatchTransfer = () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请先选择要转换的记录')
    return
  }

  batchTransferFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      batchTransferLoading.value = true
      
      setTimeout(() => {
        batchTransferLoading.value = false
        batchTransferDialogVisible.value = false
        
        // 批量更新状态
        selectedRecords.value.forEach(record => {
          const item = inventoryData.value.find(item => item.id === record.id)
          if (item) {
            item.currentStatus = batchTransferForm.targetStatus
            item.lastTransferTime = new Date().toLocaleString()
            item.statusDuration = 0
          }
        })
        
        ElMessage.success(`批量转换完成，共处理${selectedRecords.value.length}条记录`)
        selectedRecords.value = []
      }, 1500)
    }
  })
}

const handleViewHistory = (row: any) => {
  currentRecord.value = row
  historyDialogVisible.value = true
}

const handleViewDetail = (row: any) => {
  ElMessage.info(`查看${row.materialName}的详细信息`)
}

const handleApprove = (approval: any) => {
  ElMessageBox.confirm(`确定要通过申请单 ${approval.applyNo} 吗？`, '审批确认').then(() => {
    // 从待审批列表移除
    const index = pendingApprovals.value.findIndex(item => item.id === approval.id)
    if (index > -1) {
      pendingApprovals.value.splice(index, 1)
    }
    
    // 更新对应记录的状态
    const record = inventoryData.value.find(item => item.materialCode === approval.materialCode)
    if (record) {
      record.currentStatus = approval.toStatus
      record.lastTransferTime = new Date().toLocaleString()
      record.statusDuration = 0
    }
    
    ElMessage.success('审批通过，状态转换已完成')
  })
}

const handleReject = (approval: any) => {
  ElMessageBox.prompt('请输入驳回原因', '审批驳回').then(({ value }) => {
    const index = pendingApprovals.value.findIndex(item => item.id === approval.id)
    if (index > -1) {
      pendingApprovals.value.splice(index, 1)
    }
    ElMessage.success('申请已驳回')
  })
}

const handleViewApproval = (approval: any) => {
  ElMessage.info(`查看申请单 ${approval.applyNo} 详情`)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  handleSearch()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  handleSearch()
}

// 辅助方法
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    normal: 'success',
    frozen: 'info',
    pending: 'warning',
    rejected: 'danger',
    expired: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    normal: '正常',
    frozen: '冻结',
    pending: '待检',
    rejected: '不合格',
    expired: '过期'
  }
  return nameMap[status] || status
}

const getReasonName = (reason: string) => {
  const nameMap: Record<string, string> = {
    quality_pass: '质检合格',
    quality_fail: '质检不合格',
    unfreeze: '冻结解除',
    freeze: '库存冻结',
    expired: '过期处理',
    manual: '人工调整',
    other: '其他',
    batch_quality_pass: '批量质检合格',
    batch_quality_fail: '批量质检不合格',
    batch_unfreeze: '批量冻结解除',
    batch_freeze: '批量库存冻结',
    batch_manual: '批量人工调整'
  }
  return nameMap[reason] || reason
}

const getDurationClass = (duration: number) => {
  if (duration > 30) return 'long-duration'
  if (duration > 7) return 'medium-duration'
  return ''
}

const getHistoryType = (type: string) => {
  const typeMap: Record<string, string> = {
    success: 'success',
    info: 'primary',
    warning: 'warning',
    error: 'danger'
  }
  return typeMap[type] || 'primary'
}

const getAvailableStatuses = (currentStatus: string) => {
  const allStatuses = [
    { label: '正常', value: 'normal' },
    { label: '冻结', value: 'frozen' },
    { label: '待检', value: 'pending' },
    { label: '不合格', value: 'rejected' },
    { label: '过期', value: 'expired' }
  ]
  
  // 过滤掉当前状态
  return allStatuses.filter(status => status.value !== currentStatus)
}

// 生命周期
onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.inventory-status-container {
  padding: $spacing-lg;
  
  .status-management-card {
    margin-bottom: $spacing-lg;
    
    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .header-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .status-overview {
      .status-stat-item {
        display: flex;
        align-items: center;
        padding: $spacing-lg;
        border-radius: $border-radius-base;
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        
        &.status-normal {
          background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
          color: white;
        }
        
        &.status-frozen {
          background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
          color: white;
        }
        
        &.status-pending {
          background: linear-gradient(135deg, #faad14 0%, #ffc53d 100%);
          color: white;
        }
        
        &.status-rejected {
          background: linear-gradient(135deg, #f5222d 0%, #ff4d4f 100%);
          color: white;
        }
        
        .stat-icon {
          margin-right: $spacing-md;
          opacity: 0.8;
        }
        
        .stat-content {
          flex: 1;
          
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: $spacing-xs;
          }
          
          .stat-label {
            font-size: $font-size-sm;
            margin-bottom: $spacing-xs;
            opacity: 0.9;
          }
          
          .stat-amount {
            font-size: $font-size-sm;
            opacity: 0.8;
          }
        }
      }
    }
  }
  
  .search-card {
    margin-bottom: $spacing-lg;
  }
  
  .table-card {
    margin-bottom: $spacing-lg;
    
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .table-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .long-duration {
      color: $error-color;
      font-weight: bold;
    }
    
    .medium-duration {
      color: $warning-color;
      font-weight: 500;
    }
    
    .pagination {
      margin-top: $spacing-lg;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .approval-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
  }
  
  .batch-transfer-content {
    .selected-records {
      margin-top: $spacing-lg;
      
      h4 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }
    }
  }
  
  .history-content {
    .history-title {
      font-weight: 500;
      color: $text-primary;
      margin-bottom: $spacing-sm;
    }
    
    .history-description {
      color: $text-secondary;
      
      p {
        margin: $spacing-xs 0;
      }
    }
  }
  
  .form-tip {
    margin-left: $spacing-sm;
    color: $text-secondary;
    font-size: $font-size-sm;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .inventory-status-container {
    padding: $spacing-md;
    
    .status-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .status-overview {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
  }
}
</style>