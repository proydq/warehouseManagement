<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">收货登记</h2>
      <p class="description">对审核通过的入库单进行实际收货登记，记录实收数量和质量状况</p>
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
        
        <el-form-item label="收货状态">
          <el-select
            v-model="searchForm.receiveStatus"
            placeholder="请选择收货状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待收货" value="pending" />
            <el-option label="收货中" value="receiving" />
            <el-option label="已收货" value="received" />
            <el-option label="部分收货" value="partial" />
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
        
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 待收货列表 -->
    <div class="table-wrapper">
      <div class="table-header">
        <div class="table-title">
          <span>待收货列表</span>
          <el-tag type="info" size="small">共 {{ total }} 条</el-tag>
        </div>
      </div>
      
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
      >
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
        
        <el-table-column prop="receiveStatus" label="收货状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getReceiveStatusTagType(row.receiveStatus)" size="small">
              {{ getReceiveStatusText(row.receiveStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="warehouseName" label="目标仓库" width="120" />
        
        <el-table-column prop="supplierName" label="供应商" width="150" show-overflow-tooltip />
        
        <el-table-column prop="planDate" label="计划收货日期" width="120" align="center" />
        
        <el-table-column prop="totalQuantity" label="计划数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.totalQuantity.toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column prop="receivedQuantity" label="已收数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.receivedQuantity.toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column label="收货进度" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="getReceiveProgress(row)"
              :status="getProgressStatus(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="receiver" label="收货人" width="100" />
        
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
              v-if="['pending', 'receiving', 'partial'].includes(row.receiveStatus)"
              type="text"
              icon="Goods"
              @click="handleReceive(row)"
            >
              收货
            </el-button>
            
            <el-button
              v-if="row.receiveStatus === 'received'"
              type="text"
              icon="Printer"
              @click="handlePrint(row)"
            >
              打印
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
    
    <!-- 收货对话框 -->
    <el-dialog
      v-model="receiveDialogVisible"
      title="收货登记"
      width="1200px"
      :before-close="handleCloseReceiveDialog"
    >
      <div v-if="currentOrder">
        <!-- 入库单基本信息 -->
        <el-card class="order-info">
          <template #header>
            <span>入库单信息</span>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="入库单号">{{ currentOrder.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="入库类型">{{ currentOrder.typeName }}</el-descriptions-item>
            <el-descriptions-item label="目标仓库">{{ currentOrder.warehouseName }}</el-descriptions-item>
            <el-descriptions-item label="供应商">{{ currentOrder.supplierName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="计划日期">{{ currentOrder.planDate }}</el-descriptions-item>
            <el-descriptions-item label="经办人">{{ currentOrder.operator }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <!-- 物料收货明细 -->
        <el-card class="receive-details">
          <template #header>
            <span>物料收货明细</span>
          </template>
          
          <el-table :data="receiveDetails" border>
            <el-table-column type="index" label="序号" width="60" align="center" />
            
            <el-table-column prop="materialCode" label="物料编码" width="120" />
            
            <el-table-column prop="materialName" label="物料名称" width="180" />
            
            <el-table-column prop="specification" label="规格型号" width="150" />
            
            <el-table-column prop="unit" label="单位" width="80" align="center" />
            
            <el-table-column prop="planQuantity" label="计划数量" width="100" align="right" />
            
            <el-table-column label="实收数量" width="120">
              <template #default="{ row, $index }">
                <el-input-number
                  v-model="row.actualQuantity"
                  :min="0"
                  :max="row.planQuantity * 1.1"
                  :precision="2"
                  size="small"
                  style="width: 100%"
                  @change="calculateDifference($index)"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="差异数量" width="100" align="right">
              <template #default="{ row }">
                <span :class="{ 'text-danger': row.difference < 0, 'text-success': row.difference > 0 }">
                  {{ row.difference || 0 }}
                </span>
              </template>
            </el-table-column>
            
            <el-table-column label="外观检查" width="120">
              <template #default="{ row }">
                <el-select v-model="row.appearance" placeholder="选择" size="small">
                  <el-option label="完好" value="good" />
                  <el-option label="轻微破损" value="slight_damage" />
                  <el-option label="严重破损" value="serious_damage" />
                  <el-option label="包装不完整" value="incomplete_package" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="质量状态" width="120">
              <template #default="{ row }">
                <el-select v-model="row.qualityStatus" placeholder="选择" size="small">
                  <el-option label="良品" value="good" />
                  <el-option label="待检品" value="pending" />
                  <el-option label="不良品" value="defective" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="备注" width="150">
              <template #default="{ row }">
                <el-input v-model="row.receiveRemark" placeholder="备注" size="small" />
              </template>
            </el-table-column>
            
            <el-table-column label="照片" width="100">
              <template #default="{ row, $index }">
                <el-button
                  type="text"
                  icon="Camera"
                  @click="handleUploadPhoto($index)"
                  size="small"
                >
                  拍照
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- 收货信息 -->
        <el-card class="receive-form">
          <template #header>
            <span>收货信息</span>
          </template>
          
          <el-form :model="receiveForm" :rules="receiveRules" label-width="120px">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="收货人" prop="receiver">
                  <el-input v-model="receiveForm.receiver" placeholder="请输入收货人" />
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="收货时间" prop="receiveTime">
                  <el-date-picker
                    v-model="receiveForm.receiveTime"
                    type="datetime"
                    placeholder="选择收货时间"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="运输方式">
                  <el-select v-model="receiveForm.transportMethod" placeholder="请选择" style="width: 100%">
                    <el-option label="汽运" value="truck" />
                    <el-option label="铁运" value="railway" />
                    <el-option label="海运" value="sea" />
                    <el-option label="航空" value="air" />
                    <el-option label="自提" value="pickup" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="运输单号">
                  <el-input v-model="receiveForm.transportNo" placeholder="请输入运输单号" />
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="驾驶员">
                  <el-input v-model="receiveForm.driver" placeholder="请输入驾驶员姓名" />
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="车牌号">
                  <el-input v-model="receiveForm.plateNumber" placeholder="请输入车牌号" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-form-item label="收货备注">
              <el-input
                v-model="receiveForm.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入收货备注"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </div>
      
      <template #footer>
        <el-button @click="receiveDialogVisible = false">取消</el-button>
        <el-button @click="saveReceiveDraft">保存草稿</el-button>
        <el-button type="primary" @click="confirmReceive" :loading="receiveLoading">
          确认收货
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import dayjs from 'dayjs'

const router = useRouter()
const loading = ref(false)
const receiveDialogVisible = ref(false)
const receiveLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  receiveStatus: '',
  supplierId: ''
})

// 分页参数
const pagination = reactive({
  current: 1,
  size: 20
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const currentOrder = ref(null as any)
const receiveDetails = ref([])

// 供应商列表
const supplierList = ref([
  { id: '1', name: '北京供应商A', code: 'SUP001' },
  { id: '2', name: '上海供应商B', code: 'SUP002' },
  { id: '3', name: '广州供应商C', code: 'SUP003' }
])

// 收货表单
const receiveForm = reactive({
  receiver: '',
  receiveTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  transportMethod: '',
  transportNo: '',
  driver: '',
  plateNumber: '',
  remark: ''
})

const receiveRules: FormRules = {
  receiver: [{ required: true, message: '请输入收货人', trigger: 'blur' }],
  receiveTime: [{ required: true, message: '请选择收货时间', trigger: 'change' }]
}

// 模拟数据
const mockData = computed(() => [
  {
    id: '1',
    orderNo: 'PUR20241218001',
    type: 'purchase',
    typeName: '采购入库',
    receiveStatus: 'pending',
    warehouseName: '主仓库',
    supplierName: '北京供应商A',
    planDate: '2024-12-20',
    totalQuantity: 1500,
    receivedQuantity: 0,
    receiver: '',
    operator: '张三'
  },
  {
    id: '2',
    orderNo: 'PRD20241218002',
    type: 'production',
    typeName: '生产入库',
    receiveStatus: 'receiving',
    warehouseName: '成品仓',
    supplierName: '-',
    planDate: '2024-12-19',
    totalQuantity: 800,
    receivedQuantity: 300,
    receiver: '王五',
    operator: '王五'
  },
  {
    id: '3',
    orderNo: 'TRF20241218003',
    type: 'transfer',
    typeName: '调拨入库',
    receiveStatus: 'received',
    warehouseName: '备件仓',
    supplierName: '-',
    planDate: '2024-12-18',
    totalQuantity: 200,
    receivedQuantity: 200,
    receiver: '孙七',
    operator: '孙七'
  }
])

// 模拟物料明细
const mockMaterialDetails = [
  {
    materialCode: 'MT001',
    materialName: '钢板A',
    specification: '1000*2000*5mm',
    unit: '张',
    planQuantity: 100,
    actualQuantity: 0,
    difference: 0,
    appearance: 'good',
    qualityStatus: 'good',
    receiveRemark: ''
  },
  {
    materialCode: 'MT002',
    materialName: '钢管B',
    specification: 'Φ50*3mm',
    unit: 'm',
    planQuantity: 500,
    actualQuantity: 0,
    difference: 0,
    appearance: 'good',
    qualityStatus: 'good',
    receiveRemark: ''
  }
]

// 收货状态标签类型
const getReceiveStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    receiving: '',
    received: 'success',
    partial: 'info'
  }
  return types[status] || 'info'
}

// 收货状态文本
const getReceiveStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待收货',
    receiving: '收货中',
    received: '已收货',
    partial: '部分收货'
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

// 收货进度
const getReceiveProgress = (row: any) => {
  if (row.totalQuantity === 0) return 0
  return Math.round((row.receivedQuantity / row.totalQuantity) * 100)
}

// 进度状态
const getProgressStatus = (row: any) => {
  const progress = getReceiveProgress(row)
  if (progress === 100) return 'success'
  if (progress > 0) return 'warning'
  return ''
}

// 计算差异数量
const calculateDifference = (index: number) => {
  const item = receiveDetails.value[index]
  item.difference = (item.actualQuantity || 0) - item.planQuantity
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
    
    if (searchForm.receiveStatus) {
      filteredData = filteredData.filter(item => item.receiveStatus === searchForm.receiveStatus)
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
    searchForm[key as keyof typeof searchForm] = ''
  })
  pagination.current = 1
  loadData()
}

// 查看
const handleView = (row: any) => {
  router.push(`/inbound/view/${row.id}`)
}

// 收货
const handleReceive = (row: any) => {
  currentOrder.value = row
  receiveDetails.value = [...mockMaterialDetails]
  receiveForm.receiver = row.receiver || ''
  receiveDialogVisible.value = true
}

// 打印
const handlePrint = (row: any) => {
  ElMessage.success('打印功能开发中...')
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

// 上传照片
const handleUploadPhoto = (index: number) => {
  ElMessage.success('拍照功能开发中...')
}

// 关闭收货对话框
const handleCloseReceiveDialog = (done: Function) => {
  ElMessageBox.confirm('确定要关闭吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '继续编辑',
    type: 'warning'
  }).then(() => {
    done()
  }).catch(() => {
    // 取消关闭
  })
}

// 保存收货草稿
const saveReceiveDraft = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('草稿保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 确认收货
const confirmReceive = async () => {
  // 验证实收数量
  const hasActualQuantity = receiveDetails.value.some(item => item.actualQuantity > 0)
  if (!hasActualQuantity) {
    ElMessage.warning('请至少录入一条物料的实收数量')
    return
  }
  
  if (!receiveForm.receiver) {
    ElMessage.warning('请输入收货人')
    return
  }
  
  receiveLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('收货登记成功')
    receiveDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('收货登记失败')
  } finally {
    receiveLoading.value = false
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
}

.text-danger {
  color: #f56c6c;
}

.text-success {
  color: #67c23a;
}

.order-info,
.receive-details,
.receive-form {
  margin-bottom: $spacing-lg;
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
}
</style>