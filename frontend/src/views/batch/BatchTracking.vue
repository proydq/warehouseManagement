<template>
  <div class="batch-tracking">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">批次追踪</h1>
        <p class="page-description">批次全生命周期流转记录和追踪分析</p>
      </div>
      <div class="header-actions">
        <el-button @click="exportTrackingData">
          <el-icon><Download /></el-icon>
          导出追踪数据
        </el-button>
        <el-button type="primary" @click="showTraceDialog = true">
          <el-icon><Search /></el-icon>
          批次追踪查询
        </el-button>
      </div>
    </div>

    <!-- 追踪统计 -->
    <div class="tracking-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon tracking">
              <el-icon><Connection /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ trackingStats.totalBatches }}</div>
              <div class="stat-label">可追踪批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon flow">
              <el-icon><Promotion /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ trackingStats.totalFlows }}</div>
              <div class="stat-label">流转记录</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon active">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ trackingStats.avgDays }}</div>
              <div class="stat-label">平均周转天数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ trackingStats.anomalies }}</div>
              <div class="stat-label">异常记录</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 追踪分析图表 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="24">
        <el-card title="批次流转分析">
          <div ref="flowAnalysisChartRef" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="100px">
        <el-form-item label="批次号">
          <el-input v-model="searchForm.batchNo" placeholder="请输入批次号" clearable />
        </el-form-item>
        <el-form-item label="物料编码">
          <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable />
        </el-form-item>
        <el-form-item label="流转类型">
          <el-select v-model="searchForm.flowType" placeholder="请选择流转类型" clearable>
            <el-option label="入库" value="inbound" />
            <el-option label="出库" value="outbound" />
            <el-option label="调拨" value="transfer" />
            <el-option label="盘点" value="inventory" />
            <el-option label="质检" value="quality" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse" placeholder="请选择仓库" clearable>
            <el-option label="主仓库" value="main" />
            <el-option label="分拣仓" value="sorting" />
            <el-option label="冷库" value="cold" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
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

    <!-- 追踪记录列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>批次流转记录</span>
          <div>
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="table">表格视图</el-radio-button>
              <el-radio-button label="timeline">时间线视图</el-radio-button>
              <el-radio-button label="trace">追踪视图</el-radio-button>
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
        <el-table :data="trackingList" style="width: 100%" v-loading="loading">
          <el-table-column prop="batchNo" label="批次号" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewBatchTrace(row.batchNo)">
                {{ row.batchNo }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="200" />
          <el-table-column prop="flowType" label="流转类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getFlowTypeTagType(row.flowType)">
                {{ getFlowTypeText(row.flowType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="fromLocation" label="源位置" width="120" />
          <el-table-column prop="toLocation" label="目标位置" width="120" />
          <el-table-column prop="quantity" label="数量" width="100" align="right">
            <template #default="{ row }">
              {{ row.quantity.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作人" width="100" />
          <el-table-column prop="operationTime" label="操作时间" width="150" />
          <el-table-column prop="documentNo" label="相关单据" width="150">
            <template #default="{ row }">
              <el-button v-if="row.documentNo" link type="primary" @click="viewDocument(row.documentNo)">
                {{ row.documentNo }}
              </el-button>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewFlowDetail(row)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button link type="info" @click="viewBatchTrace(row.batchNo)">
                <el-icon><Connection /></el-icon>
                完整追踪
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 时间线视图 -->
      <div v-else-if="viewMode === 'timeline'">
        <div class="timeline-container">
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in trackingList"
              :key="index"
              :timestamp="record.operationTime"
              placement="top"
              :type="getTimelineType(record.flowType)"
              :icon="getTimelineIcon(record.flowType)"
            >
              <div class="timeline-content">
                <div class="timeline-header">
                  <span class="batch-no">{{ record.batchNo }}</span>
                  <el-tag :type="getFlowTypeTagType(record.flowType)" size="small">
                    {{ getFlowTypeText(record.flowType) }}
                  </el-tag>
                </div>
                <div class="timeline-detail">
                  <div class="material-info">{{ record.materialName }} ({{ record.materialCode }})</div>
                  <div class="flow-info">
                    {{ record.fromLocation }} → {{ record.toLocation }}
                    <span class="quantity">数量: {{ record.quantity.toLocaleString() }}</span>
                  </div>
                  <div class="operator-info">操作人: {{ record.operator }}</div>
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <!-- 追踪视图 -->
      <div v-else-if="viewMode === 'trace'">
        <div class="trace-container">
          <div class="batch-selector">
            <el-select
              v-model="selectedBatch"
              placeholder="请选择要追踪的批次"
              filterable
              remote
              :remote-method="searchBatches"
              style="width: 300px;"
              @change="loadBatchTrace"
            >
              <el-option
                v-for="batch in batchOptions"
                :key="batch.value"
                :label="batch.label"
                :value="batch.value"
              />
            </el-select>
          </div>

          <div v-if="currentBatchTrace" class="batch-trace">
            <div class="trace-header">
              <h3>批次追踪: {{ currentBatchTrace.batchNo }}</h3>
              <div class="trace-summary">
                <span>物料: {{ currentBatchTrace.materialName }}</span>
                <span>初始数量: {{ currentBatchTrace.initialQuantity }}</span>
                <span>当前数量: {{ currentBatchTrace.currentQuantity }}</span>
                <span>流转次数: {{ currentBatchTrace.flowCount }}</span>
              </div>
            </div>

            <!-- 流转路径图 -->
            <div class="trace-flow">
              <div class="flow-path">
                <div
                  v-for="(step, index) in currentBatchTrace.flowPath"
                  :key="index"
                  class="flow-step"
                  :class="step.status"
                >
                  <div class="step-content">
                    <div class="step-location">{{ step.location }}</div>
                    <div class="step-info">
                      <span class="step-time">{{ step.time }}</span>
                      <span class="step-quantity">{{ step.quantity }}</span>
                    </div>
                    <div class="step-operation">{{ step.operation }}</div>
                  </div>
                  <div v-if="index < currentBatchTrace.flowPath.length - 1" class="flow-arrow">
                    <el-icon><Right /></el-icon>
                  </div>
                </div>
              </div>
            </div>

            <!-- 详细记录 -->
            <div class="trace-details">
              <el-table :data="currentBatchTrace.details" style="width: 100%">
                <el-table-column prop="sequence" label="序号" width="80" align="center" />
                <el-table-column prop="operation" label="操作类型" width="120">
                  <template #default="{ row }">
                    <el-tag :type="getFlowTypeTagType(row.type)" size="small">
                      {{ row.operation }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="location" label="位置" width="150" />
                <el-table-column prop="quantity" label="数量变化" width="120" align="right">
                  <template #default="{ row }">
                    <span :class="getQuantityChangeClass(row.quantityChange)">
                      {{ row.quantityChange > 0 ? '+' : '' }}{{ row.quantityChange }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="remainingQty" label="剩余数量" width="120" align="right" />
                <el-table-column prop="operator" label="操作人" width="100" />
                <el-table-column prop="time" label="时间" width="150" />
                <el-table-column prop="documentNo" label="关联单据" width="150">
                  <template #default="{ row }">
                    <el-button v-if="row.documentNo" link type="primary" @click="viewDocument(row.documentNo)">
                      {{ row.documentNo }}
                    </el-button>
                  </template>
                </el-table-column>
                <el-table-column prop="remarks" label="备注" min-width="200" />
              </el-table>
            </div>
          </div>
        </div>
      </div>

      <div class="pagination-container" v-if="viewMode === 'table'">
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

    <!-- 批次追踪查询对话框 -->
    <el-dialog
      v-model="showTraceDialog"
      title="批次追踪查询"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="traceForm" ref="traceFormRef" label-width="100px">
        <el-form-item label="查询方式">
          <el-radio-group v-model="traceForm.queryType">
            <el-radio label="batch">按批次号</el-radio>
            <el-radio label="material">按物料</el-radio>
            <el-radio label="document">按单据</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="traceForm.queryType === 'batch'" label="批次号">
          <el-input v-model="traceForm.batchNo" placeholder="请输入批次号" />
        </el-form-item>

        <el-form-item v-if="traceForm.queryType === 'material'" label="物料">
          <el-select v-model="traceForm.materialId" placeholder="请选择物料" filterable style="width: 100%">
            <el-option
              v-for="material in materialList"
              :key="material.id"
              :label="`${material.code} - ${material.name}`"
              :value="material.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="traceForm.queryType === 'document'" label="单据号">
          <el-input v-model="traceForm.documentNo" placeholder="请输入单据号" />
        </el-form-item>

        <el-form-item label="追踪方向">
          <el-checkbox-group v-model="traceForm.directions">
            <el-checkbox label="forward">正向追踪（去向）</el-checkbox>
            <el-checkbox label="backward">反向追溯（来源）</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="时间范围">
          <el-date-picker
            v-model="traceForm.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showTraceDialog = false">取消</el-button>
          <el-button type="primary" @click="handleTraceQuery">开始追踪</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  Search,
  Connection,
  Promotion,
  Timer,
  Warning,
  RefreshRight,
  Refresh,
  View,
  Right
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 图表引用
const flowAnalysisChartRef = ref<HTMLDivElement>()

// 响应式数据
const loading = ref(false)
const viewMode = ref('table')
const showTraceDialog = ref(false)
const selectedBatch = ref('')

// 追踪统计
const trackingStats = reactive({
  totalBatches: 1856,
  totalFlows: 15678,
  avgDays: 12.5,
  anomalies: 23
})

// 查询表单
const searchForm = reactive({
  batchNo: '',
  materialCode: '',
  flowType: '',
  warehouse: '',
  dateRange: null as any
})

// 追踪查询表单
const traceForm = reactive({
  queryType: 'batch',
  batchNo: '',
  materialId: '',
  documentNo: '',
  directions: ['forward', 'backward'],
  timeRange: null as any
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 批次选项
const batchOptions = ref([
  { value: 'B20240118001', label: 'B20240118001 - 标准螺丝 M8*20' },
  { value: 'B20240118002', label: 'B20240118002 - 不锈钢板' }
])

// 物料列表
const materialList = ref([
  { id: '1', code: 'MAT001', name: '标准螺丝 M8*20' },
  { id: '2', code: 'MAT002', name: '不锈钢板 2*1000*2000' }
])

// 当前批次追踪
const currentBatchTrace = ref<any>(null)

// 追踪记录列表
const trackingList = ref([
  {
    id: '1',
    batchNo: 'B20240118001',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    flowType: 'inbound',
    fromLocation: '收货区',
    toLocation: 'A-01-01',
    quantity: 10000,
    operator: '张三',
    operationTime: '2024-01-18 10:30',
    documentNo: 'IB20240118001'
  },
  {
    id: '2',
    batchNo: 'B20240118001',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    flowType: 'outbound',
    fromLocation: 'A-01-01',
    toLocation: '发货区',
    quantity: 1500,
    operator: '李四',
    operationTime: '2024-01-19 14:20',
    documentNo: 'OB20240119001'
  }
])

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initFlowAnalysisChart()
  })
}

// 流转分析图表
const initFlowAnalysisChart = () => {
  if (!flowAnalysisChartRef.value) return
  
  const chart = echarts.init(flowAnalysisChartRef.value)
  const option = {
    title: { text: '', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库', '出库', '调拨', '盘点'] },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '入库',
        type: 'line',
        data: [320, 332, 301, 334, 390, 330],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '出库',
        type: 'line',
        data: [220, 182, 191, 234, 290, 330],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '调拨',
        type: 'line',
        data: [150, 232, 201, 154, 190, 330],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '盘点',
        type: 'line',
        data: [98, 87, 95, 120, 134, 162],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
  chart.setOption(option)
}

// 获取流转类型文本
const getFlowTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    inbound: '入库',
    outbound: '出库',
    transfer: '调拨',
    inventory: '盘点',
    quality: '质检'
  }
  return typeMap[type] || type
}

// 获取流转类型标签类型
const getFlowTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    inbound: 'success',
    outbound: 'primary',
    transfer: 'warning',
    inventory: 'info',
    quality: 'danger'
  }
  return typeMap[type] || ''
}

// 获取时间线类型
const getTimelineType = (flowType: string) => {
  const typeMap: Record<string, string> = {
    inbound: 'success',
    outbound: 'primary',
    transfer: 'warning',
    inventory: 'info',
    quality: 'danger'
  }
  return typeMap[flowType] || 'primary'
}

// 获取时间线图标
const getTimelineIcon = (flowType: string) => {
  // 这里可以根据不同的流转类型返回不同的图标组件
  return null
}

// 获取数量变化样式
const getQuantityChangeClass = (change: number) => {
  if (change > 0) return 'quantity-increase'
  if (change < 0) return 'quantity-decrease'
  return ''
}

// 搜索批次
const searchBatches = (query: string) => {
  if (query !== '') {
    // 模拟搜索批次
    setTimeout(() => {
      batchOptions.value = [
        { value: 'B20240118001', label: 'B20240118001 - 标准螺丝 M8*20' },
        { value: 'B20240118002', label: 'B20240118002 - 不锈钢板' }
      ].filter(item => item.label.toLowerCase().includes(query.toLowerCase()))
    }, 200)
  }
}

// 加载批次追踪
const loadBatchTrace = (batchNo: string) => {
  if (!batchNo) return
  
  // 模拟加载批次追踪数据
  currentBatchTrace.value = {
    batchNo: batchNo,
    materialName: '标准螺丝 M8*20',
    initialQuantity: 10000,
    currentQuantity: 7500,
    flowCount: 8,
    flowPath: [
      {
        location: '收货区',
        time: '2024-01-18 10:00',
        quantity: '10000',
        operation: '入库',
        status: 'completed'
      },
      {
        location: 'A-01-01',
        time: '2024-01-18 10:30',
        quantity: '10000',
        operation: '上架',
        status: 'completed'
      },
      {
        location: '发货区',
        time: '2024-01-19 14:20',
        quantity: '1500',
        operation: '出库',
        status: 'completed'
      },
      {
        location: 'A-01-01',
        time: '2024-01-20 09:15',
        quantity: '8500',
        operation: '当前位置',
        status: 'current'
      }
    ],
    details: [
      {
        sequence: 1,
        operation: '入库确认',
        type: 'inbound',
        location: '收货区',
        quantityChange: 10000,
        remainingQty: 10000,
        operator: '张三',
        time: '2024-01-18 10:00',
        documentNo: 'IB20240118001',
        remarks: '首次入库'
      },
      {
        sequence: 2,
        operation: '上架完成',
        type: 'transfer',
        location: 'A-01-01',
        quantityChange: 0,
        remainingQty: 10000,
        operator: '张三',
        time: '2024-01-18 10:30',
        documentNo: '',
        remarks: '上架到指定库位'
      },
      {
        sequence: 3,
        operation: '出库发货',
        type: 'outbound',
        location: '发货区',
        quantityChange: -1500,
        remainingQty: 8500,
        operator: '李四',
        time: '2024-01-19 14:20',
        documentNo: 'OB20240119001',
        remarks: '销售出库'
      }
    ]
  }
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    batchNo: '',
    materialCode: '',
    flowType: '',
    warehouse: '',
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
    pagination.total = trackingList.value.length
    loading.value = false
  }, 500)
}

// 查看批次追踪
const viewBatchTrace = (batchNo: string) => {
  selectedBatch.value = batchNo
  viewMode.value = 'trace'
  loadBatchTrace(batchNo)
}

// 查看流转详情
const viewFlowDetail = (row: any) => {
  ElMessage.info(`查看流转详情: ${row.id}`)
}

// 查看单据
const viewDocument = (documentNo: string) => {
  ElMessage.info(`查看单据: ${documentNo}`)
}

// 导出追踪数据
const exportTrackingData = () => {
  ElMessage.success('正在导出追踪数据...')
}

// 追踪查询
const handleTraceQuery = () => {
  if (traceForm.queryType === 'batch' && !traceForm.batchNo) {
    ElMessage.warning('请输入批次号')
    return
  }
  
  if (traceForm.queryType === 'material' && !traceForm.materialId) {
    ElMessage.warning('请选择物料')
    return
  }
  
  if (traceForm.queryType === 'document' && !traceForm.documentNo) {
    ElMessage.warning('请输入单据号')
    return
  }

  showTraceDialog.value = false
  viewMode.value = 'trace'
  
  // 根据查询类型加载对应的追踪数据
  if (traceForm.queryType === 'batch') {
    loadBatchTrace(traceForm.batchNo)
  }
  
  ElMessage.success('正在查询追踪数据...')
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
  initCharts()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.batch-tracking {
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

  .tracking-stats {
    margin-bottom: 20px;
    
    .stat-card {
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
        
        .el-icon {
          font-size: 24px;
        }

        &.tracking {
          background: #dbeafe;
          color: #2563eb;
        }

        &.flow {
          background: #fef3c7;
          color: #d97706;
        }

        &.active {
          background: #dcfce7;
          color: #16a34a;
        }

        &.warning {
          background: #fee2e2;
          color: #dc2626;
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

  .chart-section {
    margin-bottom: 20px;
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

  .timeline-container {
    max-height: 600px;
    overflow-y: auto;
    
    .timeline-content {
      .timeline-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
        
        .batch-no {
          font-weight: 600;
          color: #1f2937;
        }
      }
      
      .timeline-detail {
        .material-info {
          color: #374151;
          margin-bottom: 4px;
        }
        
        .flow-info {
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 4px;
          
          .quantity {
            margin-left: 12px;
            color: #059669;
          }
        }
        
        .operator-info {
          color: #6b7280;
          font-size: 12px;
        }
      }
    }
  }

  .trace-container {
    .batch-selector {
      margin-bottom: 20px;
    }
    
    .batch-trace {
      .trace-header {
        margin-bottom: 24px;
        
        h3 {
          margin: 0 0 12px 0;
          color: #1f2937;
        }
        
        .trace-summary {
          display: flex;
          gap: 24px;
          color: #6b7280;
          font-size: 14px;
        }
      }
      
      .trace-flow {
        margin-bottom: 30px;
        
        .flow-path {
          display: flex;
          align-items: center;
          gap: 20px;
          overflow-x: auto;
          padding: 20px;
          background: #f8fafc;
          border-radius: 8px;
          
          .flow-step {
            min-width: 200px;
            padding: 16px;
            background: #fff;
            border-radius: 8px;
            border: 2px solid #e5e7eb;
            text-align: center;
            
            &.completed {
              border-color: #10b981;
              background: #ecfdf5;
            }
            
            &.current {
              border-color: #3b82f6;
              background: #eff6ff;
            }
            
            .step-content {
              .step-location {
                font-weight: 600;
                color: #1f2937;
                margin-bottom: 8px;
              }
              
              .step-info {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                font-size: 12px;
                color: #6b7280;
              }
              
              .step-operation {
                font-size: 14px;
                color: #374151;
              }
            }
          }
          
          .flow-arrow {
            color: #9ca3af;
            font-size: 20px;
          }
        }
      }
    }
  }

  .quantity-increase {
    color: #10b981;
    font-weight: 600;
  }

  .quantity-decrease {
    color: #ef4444;
    font-weight: 600;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}
</style>