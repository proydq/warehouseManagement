<template>
  <div class="outbound-audit-container">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="出库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入出库单号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input
            v-model="searchForm.customerName"
            placeholder="请输入客户名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部" clearable>
            <el-option label="普通" value="normal" />
            <el-option label="紧急" value="urgent" />
            <el-option label="特急" value="veryUrgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="提交日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 待审核列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <div class="title">
          <span>待审核出库单</span>
          <el-tag type="warning" class="count-tag">{{ pendingList.length }}单</el-tag>
        </div>
        <div class="actions">
          <el-button type="success" @click="handleBatchApprove" :icon="Select" :disabled="!selectedRows.length">
            批量通过
          </el-button>
          <el-button type="danger" @click="handleBatchReject" :icon="CloseBold" :disabled="!selectedRows.length">
            批量驳回
          </el-button>
        </div>
      </div>

      <el-table
        :data="pendingList"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        @row-dblclick="handleView"
        class="data-table"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-content">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="出库类型">
                  <el-tag>{{ getTypeName(row.type) }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="申请人">{{ row.createUser }}</el-descriptions-item>
                <el-descriptions-item label="申请时间">{{ row.createTime }}</el-descriptions-item>
                <el-descriptions-item label="收货地址" :span="2">
                  {{ row.deliveryAddress || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="备注" :span="3">
                  {{ row.remark || '-' }}
                </el-descriptions-item>
              </el-descriptions>

              <h4>物料明细</h4>
              <el-table :data="row.materials" border size="small">
                <el-table-column prop="materialCode" label="物料编码" width="120" />
                <el-table-column prop="materialName" label="物料名称" />
                <el-table-column prop="specification" label="规格型号" width="120" />
                <el-table-column prop="requestQty" label="申请数量" width="100" align="right" />
                <el-table-column prop="availableQty" label="可用库存" width="100" align="right">
                  <template #default="{ row: material }">
                    <el-tag :type="material.availableQty >= material.requestQty ? 'success' : 'danger'">
                      {{ material.availableQty }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>

              <h4>库存检查</h4>
              <div class="stock-check">
                <el-row :gutter="20">
                  <el-col :span="6">
                    <div class="check-item">
                      <div class="label">库存充足性</div>
                      <el-tag :type="row.stockSufficient ? 'success' : 'danger'">
                        {{ row.stockSufficient ? '充足' : '不足' }}
                      </el-tag>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="check-item">
                      <div class="label">信用额度</div>
                      <el-tag :type="row.creditPass ? 'success' : 'warning'">
                        {{ row.creditPass ? '通过' : '超额' }}
                      </el-tag>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="check-item">
                      <div class="label">库存锁定</div>
                      <el-tag :type="row.stockLocked ? 'success' : 'info'">
                        {{ row.stockLocked ? '已锁定' : '未锁定' }}
                      </el-tag>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="check-item">
                      <div class="label">风险等级</div>
                      <el-tag :type="getRiskType(row.riskLevel)">
                        {{ row.riskLevel }}
                      </el-tag>
                    </div>
                  </el-col>
                </el-row>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="出库单号" min-width="150">
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">{{ row.orderNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="priority" label="优先级" width="90">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)">{{ getPriorityName(row.priority) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="订单金额" min-width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.totalAmount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalQty" label="总数量" width="100" align="right" />
        <el-table-column prop="outboundDate" label="出库日期" min-width="120" />
        <el-table-column prop="submitTime" label="提交时间" min-width="160" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="success" link @click="handleApprove(row)">通过</el-button>
            <el-button type="danger" link @click="handleReject(row)">驳回</el-button>
            <el-button type="primary" link @click="handleView(row)">详情</el-button>
            <el-button type="info" link @click="handleAuditLog(row)">审核记录</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" :title="auditType === 'approve' ? '审核通过' : '驳回申请'" width="500px">
      <el-form ref="auditFormRef" :model="auditForm" :rules="auditRules" label-width="100px">
        <el-form-item label="审核意见" prop="opinion">
          <el-input
            v-model="auditForm.opinion"
            type="textarea"
            :rows="4"
            :placeholder="auditType === 'approve' ? '请输入审核意见（选填）' : '请输入驳回原因（必填）'"
          />
        </el-form-item>
        <el-form-item label="下一步操作" v-if="auditType === 'approve'">
          <el-checkbox v-model="auditForm.autoRelease">自动下发拣货任务</el-checkbox>
        </el-form-item>
        <el-form-item label="通知方式">
          <el-checkbox-group v-model="auditForm.notifyMethods">
            <el-checkbox label="system">系统通知</el-checkbox>
            <el-checkbox label="email">邮件通知</el-checkbox>
            <el-checkbox label="sms">短信通知</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <!-- 审核记录对话框 -->
    <el-dialog v-model="logDialogVisible" title="审核记录" width="800px">
      <el-timeline>
        <el-timeline-item
          v-for="(log, index) in auditLogs"
          :key="index"
          :timestamp="log.time"
          :type="getLogType(log.action)"
          placement="top"
        >
          <div class="log-content">
            <div class="log-action">
              <span class="user">{{ log.user }}</span>
              <el-tag :type="getLogType(log.action)" size="small">{{ log.action }}</el-tag>
            </div>
            <div class="log-opinion" v-if="log.opinion">
              审核意见：{{ log.opinion }}
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Search,
  Refresh,
  Select,
  CloseBold
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedRows = ref<any[]>([])
const auditDialogVisible = ref(false)
const logDialogVisible = ref(false)
const auditType = ref<'approve' | 'reject'>('approve')
const currentOrder = ref<any>(null)

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customerName: '',
  priority: '',
  dateRange: null as string[] | null
})

// 审核表单
const auditFormRef = ref<FormInstance>()
const auditForm = reactive({
  opinion: '',
  autoRelease: true,
  notifyMethods: ['system']
})

// 审核规则
const auditRules = computed<FormRules>(() => ({
  opinion: auditType.value === 'reject' 
    ? [{ required: true, message: '请输入驳回原因', trigger: 'blur' }]
    : []
}))

// 审核记录
const auditLogs = ref([
  {
    time: '2024-01-18 10:30:00',
    user: '张三',
    action: '提交申请',
    opinion: '申请出库，请审核'
  },
  {
    time: '2024-01-18 11:00:00',
    user: '李四',
    action: '一级审核通过',
    opinion: '库存充足，同意出库'
  }
])

// 待审核列表数据
const pendingList = ref([
  {
    id: '1',
    orderNo: 'CK202401180001',
    type: 'sales',
    customerName: '北京科技有限公司',
    priority: 'normal',
    totalAmount: 12500.00,
    totalQty: 100,
    outboundDate: '2024-01-18',
    submitTime: '2024-01-18 09:00:00',
    createUser: '张三',
    createTime: '2024-01-18 08:30:00',
    deliveryAddress: '北京市朝阳区XX路XX号',
    remark: '客户要求尽快发货',
    stockSufficient: true,
    creditPass: true,
    stockLocked: false,
    riskLevel: '低',
    materials: [
      {
        materialCode: 'MAT001',
        materialName: '电子元件A',
        specification: 'EC-001',
        requestQty: 50,
        availableQty: 100
      },
      {
        materialCode: 'MAT002',
        materialName: '电子元件B',
        specification: 'EC-002',
        requestQty: 50,
        availableQty: 45
      }
    ]
  },
  {
    id: '2',
    orderNo: 'CK202401180006',
    type: 'sales',
    customerName: '上海贸易有限公司',
    priority: 'urgent',
    totalAmount: 35000.00,
    totalQty: 200,
    outboundDate: '2024-01-18',
    submitTime: '2024-01-18 10:00:00',
    createUser: '李四',
    createTime: '2024-01-18 09:30:00',
    deliveryAddress: '上海市浦东新区XX路XX号',
    remark: '紧急订单',
    stockSufficient: true,
    creditPass: false,
    stockLocked: true,
    riskLevel: '中',
    materials: [
      {
        materialCode: 'MAT003',
        materialName: '包装材料',
        specification: 'PK-001',
        requestQty: 200,
        availableQty: 500
      }
    ]
  },
  {
    id: '3',
    orderNo: 'CK202401180007',
    type: 'transfer',
    customerName: '华东仓库',
    priority: 'veryUrgent',
    totalAmount: 0,
    totalQty: 500,
    outboundDate: '2024-01-19',
    submitTime: '2024-01-18 11:00:00',
    createUser: '王五',
    createTime: '2024-01-18 10:30:00',
    deliveryAddress: '',
    remark: '仓库间调拨，特急处理',
    stockSufficient: false,
    creditPass: true,
    stockLocked: false,
    riskLevel: '高',
    materials: [
      {
        materialCode: 'MAT004',
        materialName: '原材料D',
        specification: 'RM-004',
        requestQty: 500,
        availableQty: 450
      }
    ]
  },
  {
    id: '4',
    orderNo: 'CK202401180008',
    type: 'sales',
    customerName: '广州商贸集团',
    priority: 'normal',
    totalAmount: 28000.00,
    totalQty: 150,
    outboundDate: '2024-01-19',
    submitTime: '2024-01-18 11:30:00',
    createUser: '赵六',
    createTime: '2024-01-18 11:00:00',
    deliveryAddress: '广州市天河区XX路XX号',
    remark: '常规订单',
    stockSufficient: true,
    creditPass: true,
    stockLocked: false,
    riskLevel: '低',
    materials: [
      {
        materialCode: 'MAT005',
        materialName: '成品A',
        specification: 'FP-001',
        requestQty: 150,
        availableQty: 200
      }
    ]
  },
  {
    id: '5',
    orderNo: 'CK202401180009',
    type: 'production',
    customerName: '生产车间C',
    priority: 'urgent',
    totalAmount: 0,
    totalQty: 800,
    outboundDate: '2024-01-18',
    submitTime: '2024-01-18 12:00:00',
    createUser: '陈七',
    createTime: '2024-01-18 11:30:00',
    deliveryAddress: '',
    remark: '生产线急需原料',
    stockSufficient: true,
    creditPass: true,
    stockLocked: true,
    riskLevel: '中',
    materials: [
      {
        materialCode: 'MAT006',
        materialName: '原料F',
        specification: 'RM-006',
        requestQty: 800,
        availableQty: 1000
      }
    ]
  },
  {
    id: '6',
    orderNo: 'CK202401180010',
    type: 'sales',
    customerName: '深圳电子公司',
    priority: 'normal',
    totalAmount: 45600.00,
    totalQty: 300,
    outboundDate: '2024-01-20',
    submitTime: '2024-01-18 12:30:00',
    createUser: '黄八',
    createTime: '2024-01-18 12:00:00',
    deliveryAddress: '深圳市南山区XX路XX号',
    remark: '月度订单',
    stockSufficient: true,
    creditPass: true,
    stockLocked: false,
    riskLevel: '低',
    materials: [
      {
        materialCode: 'MAT007',
        materialName: '电子产品G',
        specification: 'EP-007',
        requestQty: 300,
        availableQty: 500
      }
    ]
  },
  {
    id: '7',
    orderNo: 'CK202401180011',
    type: 'return',
    customerName: '天津客户B',
    priority: 'veryUrgent',
    totalAmount: 15000.00,
    totalQty: 80,
    outboundDate: '2024-01-18',
    submitTime: '2024-01-18 13:00:00',
    createUser: '周九',
    createTime: '2024-01-18 12:30:00',
    deliveryAddress: '天津市滨海新区XX路XX号',
    remark: '客户退货补发',
    stockSufficient: false,
    creditPass: true,
    stockLocked: false,
    riskLevel: '高',
    materials: [
      {
        materialCode: 'MAT008',
        materialName: '产品H',
        specification: 'PD-008',
        requestQty: 80,
        availableQty: 75
      }
    ]
  },
  {
    id: '8',
    orderNo: 'CK202401180012',
    type: 'sales',
    customerName: '苏州制造有限公司',
    priority: 'urgent',
    totalAmount: 62000.00,
    totalQty: 400,
    outboundDate: '2024-01-19',
    submitTime: '2024-01-18 13:30:00',
    createUser: '吴十',
    createTime: '2024-01-18 13:00:00',
    deliveryAddress: '苏州市工业园区XX路XX号',
    remark: '加急订单',
    stockSufficient: true,
    creditPass: false,
    stockLocked: false,
    riskLevel: '中',
    materials: [
      {
        materialCode: 'MAT009',
        materialName: '零件I',
        specification: 'PT-009',
        requestQty: 400,
        availableQty: 600
      }
    ]
  },
  {
    id: '9',
    orderNo: 'CK202401180013',
    type: 'transfer',
    customerName: '华南仓库',
    priority: 'normal',
    totalAmount: 0,
    totalQty: 1000,
    outboundDate: '2024-01-20',
    submitTime: '2024-01-18 14:00:00',
    createUser: '郑一',
    createTime: '2024-01-18 13:30:00',
    deliveryAddress: '',
    remark: '库存平衡调拨',
    stockSufficient: true,
    creditPass: true,
    stockLocked: false,
    riskLevel: '低',
    materials: [
      {
        materialCode: 'MAT010',
        materialName: '通用物料J',
        specification: 'GM-010',
        requestQty: 1000,
        availableQty: 2000
      }
    ]
  },
  {
    id: '10',
    orderNo: 'CK202401180014',
    type: 'sales',
    customerName: '杭州科技公司',
    priority: 'urgent',
    totalAmount: 88000.00,
    totalQty: 550,
    outboundDate: '2024-01-18',
    submitTime: '2024-01-18 14:30:00',
    createUser: '钱二',
    createTime: '2024-01-18 14:00:00',
    deliveryAddress: '杭州市西湖区XX路XX号',
    remark: '重要客户订单',
    stockSufficient: true,
    creditPass: true,
    stockLocked: true,
    riskLevel: '中',
    materials: [
      {
        materialCode: 'MAT011',
        materialName: '高端产品K',
        specification: 'HP-011',
        requestQty: 550,
        availableQty: 600
      }
    ]
  }
])

// 方法
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = key === 'dateRange' ? null : ''
  })
  handleSearch()
}

const handleView = (row: any) => {
  router.push(`/outbound/detail/${row.id}`)
}

const handleApprove = (row: any) => {
  auditType.value = 'approve'
  currentOrder.value = row
  auditForm.opinion = ''
  auditDialogVisible.value = true
}

const handleReject = (row: any) => {
  auditType.value = 'reject'
  currentOrder.value = row
  auditForm.opinion = ''
  auditDialogVisible.value = true
}

const handleBatchApprove = () => {
  ElMessageBox.confirm(
    `确定要批量通过选中的${selectedRows.value.length}个出库单吗？`,
    '批量审核',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量审核通过')
    // 从列表中移除已审核的项
    selectedRows.value.forEach(row => {
      const index = pendingList.value.findIndex(item => item.id === row.id)
      if (index > -1) {
        pendingList.value.splice(index, 1)
      }
    })
    selectedRows.value = []
  })
}

const handleBatchReject = () => {
  ElMessageBox.prompt('请输入批量驳回原因', '批量驳回', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputPlaceholder: '请输入驳回原因',
    inputValidator: (value) => {
      if (!value) return '请输入驳回原因'
      return true
    }
  }).then(({ value }) => {
    ElMessage.success('批量驳回成功')
    // 从列表中移除已驳回的项
    selectedRows.value.forEach(row => {
      const index = pendingList.value.findIndex(item => item.id === row.id)
      if (index > -1) {
        pendingList.value.splice(index, 1)
      }
    })
    selectedRows.value = []
  })
}

const submitAudit = async () => {
  if (auditType.value === 'reject' && !auditFormRef.value) return
  
  try {
    if (auditType.value === 'reject') {
      await auditFormRef.value?.validate()
    }
    
    submitting.value = true
    
    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const action = auditType.value === 'approve' ? '审核通过' : '驳回'
    ElMessage.success(`${action}成功`)
    
    // 从列表中移除已审核的项
    if (currentOrder.value) {
      const index = pendingList.value.findIndex(item => item.id === currentOrder.value.id)
      if (index > -1) {
        pendingList.value.splice(index, 1)
      }
    }
    
    auditDialogVisible.value = false
  } catch (error) {
    console.error('审核失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleAuditLog = (row: any) => {
  logDialogVisible.value = true
}

const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  handleSearch()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  handleSearch()
}

// 辅助方法
const getTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    sales: '销售出库',
    transfer: '调拨出库',
    production: '生产领料',
    return: '退货出库',
    scrap: '报废出库',
    other: '其他出库'
  }
  return typeMap[type] || type
}

const getPriorityType = (priority: string) => {
  const typeMap: Record<string, string> = {
    normal: 'info',
    urgent: 'warning',
    veryUrgent: 'danger'
  }
  return typeMap[priority] || 'info'
}

const getPriorityName = (priority: string) => {
  const nameMap: Record<string, string> = {
    normal: '普通',
    urgent: '紧急',
    veryUrgent: '特急'
  }
  return nameMap[priority] || priority
}

const getRiskType = (level: string) => {
  const typeMap: Record<string, string> = {
    '低': 'success',
    '中': 'warning',
    '高': 'danger'
  }
  return typeMap[level] || 'info'
}

const getLogType = (action: string) => {
  if (action.includes('通过')) return 'success'
  if (action.includes('驳回')) return 'danger'
  if (action.includes('提交')) return 'primary'
  return 'info'
}

// 生命周期
onMounted(() => {
  total.value = pendingList.value.length
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.outbound-audit-container {
  padding: $spacing-lg;
  
  .search-card {
    margin-bottom: $spacing-lg;
    
    .search-form {
      .el-form-item {
        margin-bottom: $spacing-md;
      }
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .title {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        font-size: 16px;
        font-weight: 500;
        
        .count-tag {
          font-weight: normal;
        }
      }
      
      .actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .data-table {
      margin-bottom: $spacing-lg;
      
      .expand-content {
        padding: $spacing-lg;
        
        h4 {
          margin: $spacing-lg 0 $spacing-md;
          font-size: 14px;
          font-weight: 500;
          color: $text-primary;
          
          &:first-child {
            margin-top: 0;
          }
        }
        
        .stock-check {
          .check-item {
            display: flex;
            flex-direction: column;
            gap: $spacing-xs;
            
            .label {
              font-size: 12px;
              color: $text-secondary;
            }
          }
        }
      }
    }
    
    .pagination {
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .log-content {
    .log-action {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      margin-bottom: $spacing-xs;
      
      .user {
        font-weight: 500;
      }
    }
    
    .log-opinion {
      color: $text-secondary;
      font-size: $font-size-sm;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .outbound-audit-container {
    padding: $spacing-md;
    
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: flex-start !important;
      
      .actions {
        width: 100%;
        justify-content: flex-start;
      }
    }
  }
}
</style>