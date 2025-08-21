<template>
  <div class="inventory-report">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">库存报表</h1>
        <p class="page-description">全面的库存数据分析与报表展示</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefresh" :icon="Refresh">
          刷新数据
        </el-button>
        <el-button type="success" @click="handleExport" :icon="Download">
          导出报表
        </el-button>
        <el-button type="warning" @click="handlePrint" :icon="Printer">
          打印报表
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="总库存价值" :value="totalValue" prefix="¥">
            <template #suffix>
              <span style="font-size: 14px">万元</span>
            </template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">较上月</span>
            <span class="stat-value positive">+12.3%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="SKU总数" :value="skuCount" />
          <div class="stat-footer">
            <span class="stat-label">活跃SKU</span>
            <span class="stat-value">2,856</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="库存周转率" :value="turnoverRate">
            <template #suffix>次/月</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">较上月</span>
            <span class="stat-value positive">+5.2%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="库存准确率" :value="accuracyRate">
            <template #suffix>%</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">目标值</span>
            <span class="stat-value">99.5%</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询条件 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouseId" placeholder="全部仓库" clearable style="width: 150px">
            <el-option label="主仓库" value="WH001" />
            <el-option label="原料仓库" value="WH002" />
            <el-option label="成品仓库" value="WH003" />
          </el-select>
        </el-form-item>
        <el-form-item label="物料分类">
          <el-cascader
            v-model="searchForm.categoryId"
            :options="categoryOptions"
            placeholder="请选择分类"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.stockStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="正常" value="normal" />
            <el-option label="偏高" value="high" />
            <el-option label="偏低" value="low" />
            <el-option label="缺货" value="out" />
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

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>库存趋势分析</span>
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button label="day">日</el-radio-button>
                <el-radio-button label="week">周</el-radio-button>
                <el-radio-button label="month">月</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>库存分布</span>
          </template>
          <div ref="distributionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>ABC分类分析</span>
          </template>
          <div ref="abcChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>库龄分析</span>
          </template>
          <div ref="ageChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 明细表格 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存明细</span>
          <div class="header-tools">
            <el-button-group>
              <el-button
                :type="viewMode === 'summary' ? 'primary' : 'default'"
                @click="viewMode = 'summary'"
              >
                汇总视图
              </el-button>
              <el-button
                :type="viewMode === 'detail' ? 'primary' : 'default'"
                @click="viewMode = 'detail'"
              >
                明细视图
              </el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <!-- 汇总视图 -->
      <el-table
        v-if="viewMode === 'summary'"
        :data="summaryData"
        stripe
        style="width: 100%"
        v-loading="loading"
        show-summary
        :summary-method="getSummaries"
      >
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="currentStock" label="当前库存" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.currentStock) }}
          </template>
        </el-table-column>
        <el-table-column prop="availableStock" label="可用库存" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.availableStock) }}
          </template>
        </el-table-column>
        <el-table-column prop="occupiedStock" label="占用库存" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.occupiedStock) }}
          </template>
        </el-table-column>
        <el-table-column prop="unitPrice" label="单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalValue" label="库存价值" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.totalValue) }}
          </template>
        </el-table-column>
        <el-table-column prop="stockStatus" label="库存状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStockStatusType(row.stockStatus)" size="small">
              {{ getStockStatusText(row.stockStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="turnoverDays" label="周转天数" width="100" align="right" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">查看</el-button>
            <el-button type="text" @click="viewHistory(row)">历史</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 明细视图 -->
      <el-table
        v-else
        :data="detailData"
        stripe
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" />
        <el-table-column prop="warehouse" label="仓库" width="100" />
        <el-table-column prop="area" label="库区" width="100" />
        <el-table-column prop="location" label="库位" width="120" />
        <el-table-column prop="batchNo" label="批次号" width="150" />
        <el-table-column prop="quantity" label="数量" width="100" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.quantity) }}
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="expiryDate" label="有效期至" width="120" />
        <el-table-column prop="inboundDate" label="入库日期" width="120" />
        <el-table-column prop="stockAge" label="库龄(天)" width="100" align="right" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewBatchDetail(row)">详情</el-button>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import {
  Refresh,
  Download,
  Printer,
  Search
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 统计数据
const totalValue = ref(8569.3)
const skuCount = ref(3245)
const turnoverRate = ref(4.8)
const accuracyRate = ref(99.2)

// 搜索表单
const searchForm = reactive({
  warehouseId: '',
  categoryId: [],
  dateRange: [],
  stockStatus: ''
})

// 分类选项
const categoryOptions = ref([
  {
    value: '1',
    label: '原材料',
    children: [
      { value: '11', label: '钢材' },
      { value: '12', label: '塑料' },
      { value: '13', label: '化工原料' }
    ]
  },
  {
    value: '2',
    label: '半成品',
    children: [
      { value: '21', label: '机械件' },
      { value: '22', label: '电子元件' }
    ]
  }
])

// 图表相关
const trendType = ref('month')
const viewMode = ref('summary')
const loading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(156)

// 图表引用
const trendChartRef = ref()
const distributionChartRef = ref()
const abcChartRef = ref()
const ageChartRef = ref()

// 汇总数据
const summaryData = ref([
  {
    materialCode: 'M001',
    materialName: '钢板A型',
    category: '金属材料',
    unit: 'kg',
    currentStock: 15000,
    availableStock: 12000,
    occupiedStock: 3000,
    unitPrice: 45.50,
    totalValue: 682500,
    stockStatus: 'normal',
    turnoverDays: 30
  },
  {
    materialCode: 'M002',
    materialName: '塑料颗粒B型',
    category: '化工原料',
    unit: 'kg',
    currentStock: 8500,
    availableStock: 8500,
    occupiedStock: 0,
    unitPrice: 12.80,
    totalValue: 108800,
    stockStatus: 'high',
    turnoverDays: 45
  },
  {
    materialCode: 'M003',
    materialName: '橡胶密封圈',
    category: '橡胶制品',
    unit: '个',
    currentStock: 25000,
    availableStock: 20000,
    occupiedStock: 5000,
    unitPrice: 2.50,
    totalValue: 62500,
    stockStatus: 'normal',
    turnoverDays: 15
  },
  {
    materialCode: 'M004',
    materialName: '铝合金型材',
    category: '金属材料',
    unit: 'm',
    currentStock: 500,
    availableStock: 450,
    occupiedStock: 50,
    unitPrice: 85.00,
    totalValue: 42500,
    stockStatus: 'low',
    turnoverDays: 20
  },
  {
    materialCode: 'M005',
    materialName: 'PVC管材',
    category: '塑料制品',
    unit: 'm',
    currentStock: 1200,
    availableStock: 1200,
    occupiedStock: 0,
    unitPrice: 18.50,
    totalValue: 22200,
    stockStatus: 'normal',
    turnoverDays: 25
  }
])

// 明细数据
const detailData = ref([
  {
    materialCode: 'M001',
    materialName: '钢板A型',
    warehouse: '主仓库',
    area: '存储区A',
    location: 'A01-001',
    batchNo: 'B202501001',
    quantity: 5000,
    unit: 'kg',
    productionDate: '2025-01-01',
    expiryDate: '2026-01-01',
    inboundDate: '2025-01-05',
    stockAge: 13
  },
  {
    materialCode: 'M001',
    materialName: '钢板A型',
    warehouse: '主仓库',
    area: '存储区A',
    location: 'A01-002',
    batchNo: 'B202501002',
    quantity: 3000,
    unit: 'kg',
    productionDate: '2025-01-03',
    expiryDate: '2026-01-03',
    inboundDate: '2025-01-08',
    stockAge: 10
  },
  {
    materialCode: 'M001',
    materialName: '钢板A型',
    warehouse: '主仓库',
    area: '存储区B',
    location: 'B01-001',
    batchNo: 'B202412001',
    quantity: 7000,
    unit: 'kg',
    productionDate: '2024-12-15',
    expiryDate: '2025-12-15',
    inboundDate: '2024-12-20',
    stockAge: 29
  }
])

// 格式化数字
const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 获取库存状态类型
const getStockStatusType = (status: string) => {
  const typeMap = {
    normal: 'success',
    high: 'warning',
    low: 'danger',
    out: 'info'
  }
  return typeMap[status] || ''
}

// 获取库存状态文本
const getStockStatusText = (status: string) => {
  const textMap = {
    normal: '正常',
    high: '偏高',
    low: '偏低',
    out: '缺货'
  }
  return textMap[status] || status
}

// 获取汇总数据
const getSummaries = (param: any) => {
  const { columns, data } = param
  const sums: string[] = []
  
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    
    const values = data.map((item: any) => Number(item[column.property]))
    if (column.property === 'currentStock' || 
        column.property === 'availableStock' || 
        column.property === 'occupiedStock') {
      const sum = values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)
      sums[index] = formatNumber(sum)
    } else if (column.property === 'totalValue') {
      const sum = values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)
      sums[index] = '¥' + formatNumber(sum)
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// 初始化库存趋势图表
const initTrendChart = () => {
  const chart = echarts.init(trendChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['入库', '出库', '库存量']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        axisLabel: {
          formatter: '{value}'
        }
      },
      {
        type: 'value',
        name: '库存量',
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '入库',
        type: 'bar',
        data: [2500, 3200, 2800, 3500, 4200, 3800, 4500, 4100, 3900, 4300, 4600, 5200]
      },
      {
        name: '出库',
        type: 'bar',
        data: [2200, 2900, 3100, 3300, 3800, 4000, 4200, 3900, 4100, 4000, 4400, 4800]
      },
      {
        name: '库存量',
        type: 'line',
        yAxisIndex: 1,
        data: [15000, 15300, 15000, 15200, 15600, 15400, 15700, 15900, 15700, 16000, 16200, 16600],
        smooth: true
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化库存分布图表
const initDistributionChart = () => {
  const chart = echarts.init(distributionChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库存分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35, name: '原材料' },
          { value: 25, name: '半成品' },
          { value: 20, name: '成品' },
          { value: 15, name: '包装材料' },
          { value: 5, name: '其他' }
        ]
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化ABC分类图表
const initAbcChart = () => {
  const chart = echarts.init(abcChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['数量占比', '价值占比']
    },
    xAxis: {
      type: 'category',
      data: ['A类', 'B类', 'C类']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '数量占比',
        type: 'bar',
        data: [20, 30, 50],
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '价值占比',
        type: 'bar',
        data: [70, 20, 10],
        itemStyle: {
          color: '#67c23a'
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化库龄分析图表
const initAgeChart = () => {
  const chart = echarts.init(ageChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['0-30天', '31-60天', '61-90天', '91-180天', '180天以上']
    },
    yAxis: {
      type: 'value',
      name: '库存量'
    },
    series: [
      {
        type: 'bar',
        data: [
          { value: 45, itemStyle: { color: '#67c23a' } },
          { value: 25, itemStyle: { color: '#409eff' } },
          { value: 15, itemStyle: { color: '#e6a23c' } },
          { value: 10, itemStyle: { color: '#f56c6c' } },
          { value: 5, itemStyle: { color: '#909399' } }
        ],
        label: {
          show: true,
          position: 'top',
          formatter: '{c}%'
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 事件处理
const handleRefresh = () => {
  ElMessage.success('数据已刷新')
  loadData()
}

const handleExport = () => {
  ElMessage.success('正在导出报表...')
}

const handlePrint = () => {
  window.print()
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询完成')
  }, 1000)
}

const handleReset = () => {
  Object.assign(searchForm, {
    warehouseId: '',
    categoryId: [],
    dateRange: [],
    stockStatus: ''
  })
  handleSearch()
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看物料 ${row.materialCode} 详情`)
}

const viewHistory = (row: any) => {
  ElMessage.info(`查看物料 ${row.materialCode} 历史`)
}

const viewBatchDetail = (row: any) => {
  ElMessage.info(`查看批次 ${row.batchNo} 详情`)
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  loadData()
}

const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadData()
}

const loadData = () => {
  // 加载数据
}

// 页面加载
onMounted(() => {
  nextTick(() => {
    initTrendChart()
    initDistributionChart()
    initAbcChart()
    initAgeChart()
  })
  loadData()
})
</script>

<style scoped lang="scss">
.inventory-report {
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
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .chart-container {
        height: 300px;
      }
    }
  }
  
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .pagination-container {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  }
}
</style>