<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">入库单列表</h2>
      <p class="description">查看和管理所有入库单据，支持多条件搜索和批量操作</p>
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
        
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
            <el-option label="审核通过" value="approved" />
            <el-option label="已驳回" value="rejected" />
            <el-option label="执行中" value="executing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="目标仓库">
          <el-select
            v-model="searchForm.warehouseId"
            placeholder="请选择仓库"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="warehouse in warehouseList"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="供应商">
          <el-select
            v-model="searchForm.supplierId"
            placeholder="请选择供应商"
            clearable
            filterable
            style="width: 180px"
          >
            <el-option
              v-for="supplier in supplierList"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="创建日期">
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
          <el-button type="success" icon="Download" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 表格工具栏 -->
    <div class="table-wrapper">
      <div class="table-header">
        <div class="table-title">
          <span>入库单列表</span>
          <el-tag type="info" size="small">共 {{ total }} 条</el-tag>
        </div>
        <div class="table-actions">
          <el-button
            type="primary"
            icon="Plus"
            @click="handleCreate"
          >
            新增入库单
          </el-button>
          <el-button
            type="warning"
            icon="Edit"
            :disabled="!selectedRows.length"
            @click="handleBatchEdit"
          >
            批量修改
          </el-button>
          <el-button
            type="danger"
            icon="Delete"
            :disabled="!selectedRows.length"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
        </div>
      </div>
      
      <!-- 数据表格 -->
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
        @sort-change="handleSortChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        
        <el-table-column
          prop="orderNo"
          label="入库单号"
          width="160"
          fixed="left"
          sortable="custom"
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
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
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
        
        <el-table-column prop="operator" label="经办人" width="100" />
        
        <el-table-column prop="planDate" label="计划入库日期" width="120" align="center" />
        
        <el-table-column prop="createTime" label="创建时间" width="160" align="center" sortable="custom" />
        
        <el-table-column prop="creator" label="创建人" width="100" />
        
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
              v-if="row.status === 'draft'"
              type="text"
              icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            
            <el-button
              v-if="['draft', 'pending'].includes(row.status)"
              type="text"
              icon="Delete"
              @click="handleDelete(row)"
              style="color: #f56c6c"
            >
              删除
            </el-button>
            
            <el-button
              v-if="row.status === 'approved'"
              type="text"
              icon="Goods"
              @click="handleReceive(row)"
            >
              收货
            </el-button>
            
            <el-dropdown
              v-if="getMoreActions(row).length > 0"
              @command="(command) => handleCommand(command, row)"
            >
              <el-button type="text" icon="More">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="action in getMoreActions(row)"
                    :key="action.command"
                    :command="action.command"
                    :icon="action.icon"
                  >
                    {{ action.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
    
    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      :title="batchOperation.title"
      width="500px"
    >
      <div v-if="batchOperation.type === 'edit'">
        <el-form :model="batchForm" label-width="100px">
          <el-form-item label="目标仓库">
            <el-select v-model="batchForm.warehouseId" placeholder="请选择仓库" style="width: 100%">
              <el-option
                v-for="warehouse in warehouseList"
                :key="warehouse.id"
                :label="warehouse.name"
                :value="warehouse.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="经办人">
            <el-input v-model="batchForm.operator" placeholder="请输入经办人" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="batchForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <div v-else-if="batchOperation.type === 'delete'">
        <p>确定要删除选中的 {{ selectedRows.length }} 条入库单吗？</p>
        <p style="color: #f56c6c; font-size: 12px; margin-top: 10px;">
          注意：删除后数据无法恢复，请谨慎操作
        </p>
      </div>
      
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="confirmBatchOperation"
          :loading="batchLoading"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TableInstance } from 'element-plus'

const router = useRouter()
const tableRef = ref<TableInstance>()
const loading = ref(false)
const batchDialogVisible = ref(false)
const batchLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  type: '',
  status: '',
  warehouseId: '',
  supplierId: '',
  dateRange: null as any
})

// 分页参数
const pagination = reactive({
  current: 1,
  size: 20
})

// 排序参数
const sortParams = reactive({
  prop: '',
  order: ''
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const selectedRows = ref([])

// 批量操作
const batchOperation = reactive({
  type: '',
  title: ''
})

const batchForm = reactive({
  warehouseId: '',
  operator: '',
  remark: ''
})

// 基础数据
const warehouseList = ref([
  { id: '1', name: '主仓库', code: 'WH001' },
  { id: '2', name: '原料仓', code: 'WH002' },
  { id: '3', name: '成品仓', code: 'WH003' },
  { id: '4', name: '备件仓', code: 'WH004' }
])

const supplierList = ref([
  { id: '1', name: '北京供应商A', code: 'SUP001' },
  { id: '2', name: '上海供应商B', code: 'SUP002' },
  { id: '3', name: '广州供应商C', code: 'SUP003' }
])

// 模拟数据
const mockData = computed(() => [
  {
    id: '1',
    orderNo: 'PUR20241218001',
    type: 'purchase',
    typeName: '采购入库',
    status: 'pending',
    warehouseName: '主仓库',
    supplierName: '北京供应商A',
    totalQuantity: 1500,
    totalAmount: 25600.50,
    operator: '张三',
    planDate: '2024-12-20',
    createTime: '2024-12-18 09:30:00',
    creator: '李四',
    remark: '紧急采购物料'
  },
  {
    id: '2',
    orderNo: 'PRD20241218002',
    type: 'production',
    typeName: '生产入库',
    status: 'approved',
    warehouseName: '成品仓',
    supplierName: '-',
    totalQuantity: 800,
    totalAmount: 45200.00,
    operator: '王五',
    planDate: '2024-12-19',
    createTime: '2024-12-18 10:15:00',
    creator: '赵六',
    remark: '生产线A产品入库'
  },
  {
    id: '3',
    orderNo: 'TRF20241218003',
    type: 'transfer',
    typeName: '调拨入库',
    status: 'completed',
    warehouseName: '备件仓',
    supplierName: '-',
    totalQuantity: 200,
    totalAmount: 8900.00,
    operator: '孙七',
    planDate: '2024-12-18',
    createTime: '2024-12-18 08:45:00',
    creator: '周八',
    remark: '仓库间物料调拨'
  },
  {
    id: '4',
    orderNo: 'RET20241218004',
    type: 'return',
    typeName: '退货入库',
    status: 'rejected',
    warehouseName: '主仓库',
    supplierName: '上海供应商B',
    totalQuantity: 50,
    totalAmount: 1200.00,
    operator: '钱九',
    planDate: '2024-12-21',
    createTime: '2024-12-18 11:20:00',
    creator: '吴十',
    remark: '客户退货处理'
  },
  {
    id: '5',
    orderNo: 'PUR20241218005',
    type: 'purchase',
    typeName: '采购入库',
    status: 'draft',
    warehouseName: '原料仓',
    supplierName: '广州供应商C',
    totalQuantity: 3000,
    totalAmount: 78500.00,
    operator: '陈一',
    planDate: '2024-12-22',
    createTime: '2024-12-18 14:30:00',
    creator: '林二',
    remark: '月度原料采购'
  },
  {
    id: '6',
    orderNo: 'TRN20241218006',
    type: 'transfer',
    typeName: '调拨入库',
    status: 'executing',
    warehouseName: '华东仓库',
    supplierName: '华北仓库',
    totalQuantity: 800,
    totalAmount: 45000.00,
    operator: '黄三',
    planDate: '2024-12-19',
    createTime: '2024-12-18 15:00:00',
    creator: '周四',
    remark: '区域库存调配'
  },
  {
    id: '7',
    orderNo: 'PUR20241218007',
    type: 'purchase',
    typeName: '采购入库',
    status: 'approved',
    warehouseName: '成品仓',
    supplierName: '深圳供应商D',
    totalQuantity: 1500,
    totalAmount: 125000.00,
    operator: '郑五',
    planDate: '2024-12-20',
    createTime: '2024-12-18 15:30:00',
    creator: '王六',
    remark: '电子元件采购'
  },
  {
    id: '8',
    orderNo: 'RET20241218008',
    type: 'return',
    typeName: '退货入库',
    status: 'pending',
    warehouseName: '主仓库',
    supplierName: '天津客户A',
    totalQuantity: 120,
    totalAmount: 8900.00,
    operator: '孙七',
    planDate: '2024-12-21',
    createTime: '2024-12-18 16:00:00',
    creator: '李八',
    remark: '质量问题退货'
  },
  {
    id: '9',
    orderNo: 'PRD20241218009',
    type: 'production',
    typeName: '生产入库',
    status: 'completed',
    warehouseName: '成品仓',
    supplierName: '生产车间B',
    totalQuantity: 2000,
    totalAmount: 180000.00,
    operator: '周九',
    planDate: '2024-12-18',
    createTime: '2024-12-18 08:00:00',
    creator: '吴十',
    remark: '日产成品入库'
  },
  {
    id: '10',
    orderNo: 'PUR20241218010',
    type: 'purchase',
    typeName: '采购入库',
    status: 'draft',
    warehouseName: '原料仓',
    supplierName: '苏州供应商E',
    totalQuantity: 600,
    totalAmount: 32000.00,
    operator: '冯一',
    planDate: '2024-12-23',
    createTime: '2024-12-18 17:00:00',
    creator: '陈二',
    remark: '辅料采购订单'
  }
])

// 状态标签类型
const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    draft: 'info',
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    executing: '',
    completed: 'success',
    cancelled: 'info'
  }
  return types[status] || 'info'
}

// 状态文本
const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    draft: '草稿',
    pending: '待审核',
    approved: '审核通过',
    rejected: '已驳回',
    executing: '执行中',
    completed: '已完成',
    cancelled: '已取消'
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

// 获取更多操作
const getMoreActions = (row: any) => {
  const actions = []
  
  if (row.status === 'pending') {
    actions.push({ command: 'approve', label: '审核', icon: 'Select' })
  }
  
  if (['draft', 'rejected'].includes(row.status)) {
    actions.push({ command: 'copy', label: '复制', icon: 'CopyDocument' })
  }
  
  actions.push({ command: 'print', label: '打印', icon: 'Printer' })
  actions.push({ command: 'export', label: '导出', icon: 'Download' })
  
  return actions
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 简单的搜索过滤逻辑
    let filteredData = [...mockData.value]
    
    if (searchForm.orderNo) {
      filteredData = filteredData.filter(item => 
        item.orderNo.toLowerCase().includes(searchForm.orderNo.toLowerCase())
      )
    }
    
    if (searchForm.type) {
      filteredData = filteredData.filter(item => item.type === searchForm.type)
    }
    
    if (searchForm.status) {
      filteredData = filteredData.filter(item => item.status === searchForm.status)
    }
    
    total.value = filteredData.length
    
    // 分页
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

// 导出
const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

// 新增
const handleCreate = () => {
  router.push('/inbound/create')
}

// 查看
const handleView = (row: any) => {
  router.push(`/inbound/view/${row.id}`)
}

// 编辑
const handleEdit = (row: any) => {
  router.push(`/inbound/edit/${row.id}`)
}

// 删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除入库单 ${row.orderNo} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 模拟删除API
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('删除成功')
    loadData()
  })
}

// 收货
const handleReceive = (row: any) => {
  router.push(`/inbound/receive/${row.id}`)
}

// 更多操作
const handleCommand = (command: string, row: any) => {
  switch (command) {
    case 'approve':
      router.push(`/inbound/audit/${row.id}`)
      break
    case 'copy':
      ElMessage.success('复制功能开发中...')
      break
    case 'print':
      ElMessage.success('打印功能开发中...')
      break
    case 'export':
      ElMessage.success('导出功能开发中...')
      break
  }
}

// 选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 排序变化
const handleSortChange = ({ prop, order }: any) => {
  sortParams.prop = prop
  sortParams.order = order
  loadData()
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

// 批量编辑
const handleBatchEdit = () => {
  batchOperation.type = 'edit'
  batchOperation.title = '批量修改'
  batchDialogVisible.value = true
}

// 批量删除
const handleBatchDelete = () => {
  batchOperation.type = 'delete'
  batchOperation.title = '批量删除'
  batchDialogVisible.value = true
}

// 确认批量操作
const confirmBatchOperation = async () => {
  batchLoading.value = true
  try {
    // 模拟批量操作API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (batchOperation.type === 'edit') {
      ElMessage.success(`成功修改 ${selectedRows.value.length} 条记录`)
    } else if (batchOperation.type === 'delete') {
      ElMessage.success(`成功删除 ${selectedRows.value.length} 条记录`)
    }
    
    batchDialogVisible.value = false
    selectedRows.value = []
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    batchLoading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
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

// 响应式设计
@media (max-width: 768px) {
  .search-form {
    :deep(.el-form-item) {
      display: block;
      margin-bottom: $spacing-sm;
      
      .el-form-item__content {
        margin-left: 0 !important;
      }
    }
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