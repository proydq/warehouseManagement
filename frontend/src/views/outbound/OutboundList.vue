<template>
  <div class="outbound-list-container">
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
        <el-form-item label="出库类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable>
            <el-option label="销售出库" value="sales" />
            <el-option label="调拨出库" value="transfer" />
            <el-option label="生产领料" value="production" />
            <el-option label="退货出库" value="return" />
            <el-option label="报废出库" value="scrap" />
            <el-option label="其他出库" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
            <el-option label="已审核" value="approved" />
            <el-option label="拣货中" value="picking" />
            <el-option label="已拣货" value="picked" />
            <el-option label="已复核" value="checked" />
            <el-option label="已发货" value="shipped" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input
            v-model="searchForm.customerName"
            placeholder="请输入客户名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="出库日期">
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
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部" clearable>
            <el-option label="普通" value="normal" />
            <el-option label="紧急" value="urgent" />
            <el-option label="特急" value="veryUrgent" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
          <el-button type="info" @click="toggleAdvanced" :icon="Operation">
            {{ showAdvanced ? '收起' : '高级' }}
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 高级搜索 -->
      <el-collapse-transition>
        <div v-show="showAdvanced" class="advanced-search">
          <el-form :inline="true" :model="searchForm">
            <el-form-item label="物料编码">
              <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable />
            </el-form-item>
            <el-form-item label="创建人">
              <el-input v-model="searchForm.createUser" placeholder="请输入创建人" clearable />
            </el-form-item>
            <el-form-item label="仓库">
              <el-select v-model="searchForm.warehouse" placeholder="全部" clearable>
                <el-option label="主仓库" value="main" />
                <el-option label="华北仓库" value="north" />
                <el-option label="华东仓库" value="east" />
                <el-option label="华南仓库" value="south" />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
      </el-collapse-transition>
    </el-card>

    <!-- 操作栏 -->
    <el-card class="table-card">
      <div class="table-header">
        <div class="left-actions">
          <el-button type="primary" @click="handleCreate" :icon="Plus">创建出库单</el-button>
          <el-button type="success" @click="handleBatchApprove" :icon="Select" :disabled="!selectedRows.length">
            批量审核
          </el-button>
          <el-button type="warning" @click="handleBatchPrint" :icon="Printer" :disabled="!selectedRows.length">
            批量打印
          </el-button>
          <el-button type="danger" @click="handleBatchCancel" :icon="Delete" :disabled="!selectedRows.length">
            批量取消
          </el-button>
          <el-button @click="handleExport" :icon="Download">导出</el-button>
        </div>
        <div class="right-actions">
          <el-button-group>
            <el-button :type="viewMode === 'table' ? 'primary' : 'default'" @click="viewMode = 'table'">
              列表
            </el-button>
            <el-button :type="viewMode === 'card' ? 'primary' : 'default'" @click="viewMode = 'card'">
              卡片
            </el-button>
          </el-button-group>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="statistics-bar">
        <el-row :gutter="20">
          <el-col :span="4">
            <el-statistic title="待审核" :value="statistics.pending">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
          <el-col :span="4">
            <el-statistic title="拣货中" :value="statistics.picking">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
          <el-col :span="4">
            <el-statistic title="待复核" :value="statistics.toCheck">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
          <el-col :span="4">
            <el-statistic title="待发货" :value="statistics.toShip">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
          <el-col :span="4">
            <el-statistic title="今日出库" :value="statistics.todayTotal">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
          <el-col :span="4">
            <el-statistic title="本月出库" :value="statistics.monthTotal">
              <template #suffix>单</template>
            </el-statistic>
          </el-col>
        </el-row>
      </div>

      <!-- 表格视图 -->
      <el-table
        v-if="viewMode === 'table'"
        :data="tableData"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        @row-dblclick="handleView"
        class="data-table"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="出库单号" width="150" fixed>
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">{{ row.orderNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="出库类型" width="100">
          <template #default="{ row }">
            <el-tag>{{ getTypeName(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户名称" width="180" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)">{{ getPriorityName(row.priority) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalQty" label="总数量" width="100" align="right" />
        <el-table-column prop="outboundDate" label="出库日期" width="120" />
        <el-table-column prop="warehouse" label="仓库" width="100" />
        <el-table-column prop="createUser" label="创建人" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(row)" v-if="row.status === 'draft'">
              编辑
            </el-button>
            <el-button type="success" link @click="handleApprove(row)" v-if="row.status === 'pending'">
              审核
            </el-button>
            <el-button type="warning" link @click="handlePick(row)" v-if="row.status === 'approved'">
              拣货
            </el-button>
            <el-button type="info" link @click="handleCheck(row)" v-if="row.status === 'picked'">
              复核
            </el-button>
            <el-button type="success" link @click="handleShip(row)" v-if="row.status === 'checked'">
              发货
            </el-button>
            <el-button type="warning" link @click="handlePrint(row)">打印</el-button>
            <el-button type="danger" link @click="handleCancel(row)" v-if="canCancel(row.status)">
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 卡片视图 -->
      <div v-else class="card-view">
        <el-row :gutter="20">
          <el-col :span="8" v-for="item in tableData" :key="item.id">
            <el-card class="outbound-card" @click="handleView(item)">
              <div class="card-header">
                <span class="order-no">{{ item.orderNo }}</span>
                <el-tag :type="getStatusType(item.status)">{{ getStatusName(item.status) }}</el-tag>
              </div>
              <el-descriptions :column="1" size="small">
                <el-descriptions-item label="出库类型">
                  <el-tag size="small">{{ getTypeName(item.type) }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="客户名称">{{ item.customerName }}</el-descriptions-item>
                <el-descriptions-item label="总数量">{{ item.totalQty }}</el-descriptions-item>
                <el-descriptions-item label="出库日期">{{ item.outboundDate }}</el-descriptions-item>
                <el-descriptions-item label="优先级">
                  <el-tag size="small" :type="getPriorityType(item.priority)">
                    {{ getPriorityName(item.priority) }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
              <div class="card-footer">
                <el-button-group size="small">
                  <el-button type="primary" @click.stop="handleView(item)">查看</el-button>
                  <el-button v-if="item.status === 'pending'" type="success" @click.stop="handleApprove(item)">
                    审核
                  </el-button>
                  <el-button @click.stop="handlePrint(item)">打印</el-button>
                </el-button-group>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  Select,
  Delete,
  Download,
  Printer,
  Operation
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showAdvanced = ref(false)
const viewMode = ref<'table' | 'card'>('table')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedRows = ref<any[]>([])

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  type: '',
  status: '',
  customerName: '',
  dateRange: null as string[] | null,
  priority: '',
  materialCode: '',
  createUser: '',
  warehouse: ''
})

// 统计数据
const statistics = reactive({
  pending: 5,
  picking: 3,
  toCheck: 2,
  toShip: 4,
  todayTotal: 12,
  monthTotal: 156
})

// 表格数据
const tableData = ref([
  {
    id: '1',
    orderNo: 'CK202401180001',
    type: 'sales',
    customerName: '北京科技有限公司',
    status: 'pending',
    priority: 'normal',
    totalQty: 100,
    outboundDate: '2024-01-18',
    warehouse: '主仓库',
    createUser: '张三',
    createTime: '2024-01-18 09:00:00'
  },
  {
    id: '2',
    orderNo: 'CK202401180002',
    type: 'transfer',
    customerName: '华东仓库',
    status: 'approved',
    priority: 'urgent',
    totalQty: 200,
    outboundDate: '2024-01-18',
    warehouse: '主仓库',
    createUser: '李四',
    createTime: '2024-01-18 10:00:00'
  },
  {
    id: '3',
    orderNo: 'CK202401180003',
    type: 'production',
    customerName: '生产车间A',
    status: 'picking',
    priority: 'veryUrgent',
    totalQty: 500,
    outboundDate: '2024-01-18',
    warehouse: '原料库',
    createUser: '王五',
    createTime: '2024-01-18 11:00:00'
  },
  {
    id: '4',
    orderNo: 'CK202401180004',
    type: 'sales',
    customerName: '上海贸易有限公司',
    status: 'picked',
    priority: 'normal',
    totalQty: 150,
    outboundDate: '2024-01-18',
    warehouse: '主仓库',
    createUser: '赵六',
    createTime: '2024-01-18 12:00:00'
  },
  {
    id: '5',
    orderNo: 'CK202401180005',
    type: 'return',
    customerName: '深圳电子科技公司',
    status: 'checked',
    priority: 'normal',
    totalQty: 50,
    outboundDate: '2024-01-18',
    warehouse: '主仓库',
    createUser: '张三',
    createTime: '2024-01-18 13:00:00'
  },
  {
    id: '6',
    orderNo: 'CK202401180006',
    type: 'sales',
    customerName: '广州商贸集团',
    status: 'shipped',
    priority: 'urgent',
    totalQty: 300,
    outboundDate: '2024-01-18',
    warehouse: '华南仓库',
    createUser: '陈七',
    createTime: '2024-01-18 14:00:00'
  },
  {
    id: '7',
    orderNo: 'CK202401180007',
    type: 'scrap',
    customerName: '废料处理中心',
    status: 'draft',
    priority: 'normal',
    totalQty: 80,
    outboundDate: '2024-01-19',
    warehouse: '主仓库',
    createUser: '黄八',
    createTime: '2024-01-18 14:30:00'
  },
  {
    id: '8',
    orderNo: 'CK202401180008',
    type: 'sales',
    customerName: '天津制造有限公司',
    status: 'pending',
    priority: 'veryUrgent',
    totalQty: 600,
    outboundDate: '2024-01-18',
    warehouse: '华北仓库',
    createUser: '周九',
    createTime: '2024-01-18 15:00:00'
  },
  {
    id: '9',
    orderNo: 'CK202401180009',
    type: 'transfer',
    customerName: '西部仓库',
    status: 'approved',
    priority: 'normal',
    totalQty: 400,
    outboundDate: '2024-01-19',
    warehouse: '主仓库',
    createUser: '吴十',
    createTime: '2024-01-18 15:30:00'
  },
  {
    id: '10',
    orderNo: 'CK202401180010',
    type: 'production',
    customerName: '生产车间B',
    status: 'cancelled',
    priority: 'urgent',
    totalQty: 250,
    outboundDate: '2024-01-18',
    warehouse: '原料库',
    createUser: '郑一',
    createTime: '2024-01-18 16:00:00'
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

const toggleAdvanced = () => {
  showAdvanced.value = !showAdvanced.value
}

const handleCreate = () => {
  router.push('/outbound/create')
}

const handleView = (row: any) => {
  router.push(`/outbound/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/outbound/edit/${row.id}`)
}

const handleApprove = (row: any) => {
  ElMessageBox.confirm('确定要审核通过此出库单吗？', '审核确认', {
    confirmButtonText: '通过',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 'approved'
    ElMessage.success('审核通过')
  })
}

const handlePick = (row: any) => {
  router.push(`/outbound/pick/${row.id}`)
}

const handleCheck = (row: any) => {
  router.push(`/outbound/check/${row.id}`)
}

const handleShip = (row: any) => {
  ElMessageBox.confirm('确定要确认发货吗？', '发货确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 'shipped'
    ElMessage.success('发货成功')
  })
}

const handlePrint = (row: any) => {
  ElMessage.info(`打印出库单：${row.orderNo}`)
}

const handleCancel = (row: any) => {
  ElMessageBox.confirm('确定要取消此出库单吗？', '取消确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 'cancelled'
    ElMessage.success('已取消')
  })
}

const handleBatchApprove = () => {
  ElMessageBox.confirm(
    `确定要批量审核选中的${selectedRows.value.length}个出库单吗？`,
    '批量审核',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量审核成功')
  })
}

const handleBatchPrint = () => {
  ElMessage.info(`批量打印${selectedRows.value.length}个出库单`)
}

const handleBatchCancel = () => {
  ElMessageBox.confirm(
    `确定要批量取消选中的${selectedRows.value.length}个出库单吗？`,
    '批量取消',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量取消成功')
  })
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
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

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    draft: 'info',
    pending: 'warning',
    approved: '',
    picking: 'warning',
    picked: '',
    checked: 'success',
    shipped: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    draft: '草稿',
    pending: '待审核',
    approved: '已审核',
    picking: '拣货中',
    picked: '已拣货',
    checked: '已复核',
    shipped: '已发货',
    cancelled: '已取消'
  }
  return nameMap[status] || status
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

const canCancel = (status: string) => {
  return ['draft', 'pending', 'approved'].includes(status)
}

// 生命周期
onMounted(() => {
  total.value = tableData.value.length
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.outbound-list-container {
  padding: $spacing-lg;
  
  .search-card {
    margin-bottom: $spacing-lg;
    
    .search-form {
      .el-form-item {
        margin-bottom: $spacing-md;
      }
    }
    
    .advanced-search {
      padding-top: $spacing-md;
      border-top: 1px solid $border-color;
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .left-actions,
      .right-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .statistics-bar {
      margin-bottom: $spacing-lg;
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: 4px;
    }
    
    .data-table {
      margin-bottom: $spacing-lg;
    }
    
    .card-view {
      margin-bottom: $spacing-lg;
      
      .outbound-card {
        margin-bottom: $spacing-md;
        cursor: pointer;
        transition: all $transition-duration;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: $box-shadow-dark;
        }
        
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: $spacing-md;
          
          .order-no {
            font-weight: 500;
            color: $primary-color;
          }
        }
        
        .card-footer {
          margin-top: $spacing-md;
          padding-top: $spacing-md;
          border-top: 1px solid $border-color;
        }
      }
    }
    
    .pagination {
      display: flex;
      justify-content: flex-end;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .outbound-list-container {
    padding: $spacing-md;
    
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      
      .left-actions,
      .right-actions {
        width: 100%;
        justify-content: flex-start;
        flex-wrap: wrap;
      }
    }
    
    .card-view {
      .el-col {
        span: 24;
      }
    }
  }
}
</style>