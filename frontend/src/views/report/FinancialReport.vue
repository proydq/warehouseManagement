<template>
  <div class="financial-report">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">财务报表</h1>
        <p class="page-description">库存成本分析与财务数据统计</p>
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

    <!-- 财务概览卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="库存总价值" :value="financialStats.totalValue" :precision="2">
            <template #prefix>¥</template>
            <template #suffix>万元</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">较上月</span>
            <span class="stat-value positive">+8.5%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="资金占用" :value="financialStats.capitalOccupied" :precision="2">
            <template #prefix>¥</template>
            <template #suffix>万元</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">占用率</span>
            <span class="stat-value">65.3%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="本月盈亏" :value="financialStats.monthlyProfit" :precision="2">
            <template #prefix>¥</template>
            <template #suffix>万元</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">利润率</span>
            <span class="stat-value positive">12.8%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="运营成本" :value="financialStats.operatingCost" :precision="2">
            <template #prefix>¥</template>
            <template #suffix>万元</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">成本率</span>
            <span class="stat-value">28.5%</span>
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
        <el-form-item label="成本中心">
          <el-select v-model="searchForm.costCenter" placeholder="选择成本中心" clearable style="width: 150px">
            <el-option label="采购成本" value="purchase" />
            <el-option label="仓储成本" value="storage" />
            <el-option label="运输成本" value="transport" />
            <el-option label="人工成本" value="labor" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="monthrange"
            range-separator="至"
            start-placeholder="开始月份"
            end-placeholder="结束月份"
            value-format="YYYY-MM"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="分析维度">
          <el-select v-model="searchForm.dimension" placeholder="选择维度" style="width: 120px">
            <el-option label="按月份" value="month" />
            <el-option label="按季度" value="quarter" />
            <el-option label="按年度" value="year" />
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
              <span>成本趋势分析</span>
              <el-radio-group v-model="costTrendType" size="small">
                <el-radio-button label="total">总成本</el-radio-button>
                <el-radio-button label="category">分类成本</el-radio-button>
                <el-radio-button label="average">平均成本</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="costTrendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>成本构成分析</span>
          </template>
          <div ref="costStructureChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>资金占用分析</span>
          </template>
          <div ref="capitalChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>盈亏分析</span>
          </template>
          <div ref="profitChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 成本明细表 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>成本明细</span>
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
        <el-table-column prop="period" label="期间" width="120" />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column prop="purchaseCost" label="采购成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.purchaseCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="storageCost" label="仓储成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.storageCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="transportCost" label="运输成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.transportCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="laborCost" label="人工成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.laborCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="otherCost" label="其他成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.otherCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalCost" label="总成本" width="150" align="right">
          <template #default="{ row }">
            <span style="font-weight: bold; color: #f56c6c">
              ¥{{ formatNumber(row.totalCost) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="收入" width="150" align="right">
          <template #default="{ row }">
            <span style="color: #67c23a">
              ¥{{ formatNumber(row.revenue) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="profit" label="利润" min-width="150" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.profit >= 0 ? '#67c23a' : '#f56c6c' }">
              ¥{{ formatNumber(row.profit) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="profitRate" label="利润率" width="100" align="right">
          <template #default="{ row }">
            <el-tag :type="row.profitRate >= 10 ? 'success' : row.profitRate >= 0 ? 'warning' : 'danger'" size="small">
              {{ row.profitRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">详情</el-button>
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
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="orderNo" label="单据号" width="150" />
        <el-table-column prop="type" label="业务类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" />
        <el-table-column prop="quantity" label="数量" width="100" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.quantity) }}
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="unitCost" label="单位成本" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.unitCost.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalCost" label="总成本" width="140" align="right">
          <template #default="{ row }">
            ¥{{ formatNumber(row.totalCost) }}
          </template>
        </el-table-column>
        <el-table-column prop="costCenter" label="成本中心" width="120">
          <template #default="{ row }">
            {{ getCostCenterText(row.costCenter) }}
          </template>
        </el-table-column>
        <el-table-column prop="department" label="部门" width="120" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewCostDetail(row)">详情</el-button>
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

    <!-- 费用统计 -->
    <el-card class="expense-card" shadow="never">
      <template #header>
        <span>费用统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="8" v-for="expense in expenseList" :key="expense.id">
          <div class="expense-item">
            <div class="expense-header">
              <span class="expense-name">{{ expense.name }}</span>
              <el-tag :type="expense.trend === 'up' ? 'danger' : 'success'" size="small">
                {{ expense.trend === 'up' ? '↑' : '↓' }} {{ expense.changeRate }}%
              </el-tag>
            </div>
            <div class="expense-amount">¥{{ formatNumber(expense.amount) }}</div>
            <el-progress :percentage="expense.percentage" :color="expense.color" />
            <div class="expense-detail">
              <span>占比：{{ expense.percentage }}%</span>
              <span>预算：¥{{ formatNumber(expense.budget) }}</span>
            </div>
          </div>
        </el-col>
      </el-row>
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

// 财务统计
const financialStats = reactive({
  totalValue: 12856.35,
  capitalOccupied: 8456.20,
  monthlyProfit: 1258.65,
  operatingCost: 3658.50
})

// 搜索表单
const searchForm = reactive({
  warehouseId: '',
  costCenter: '',
  dateRange: [],
  dimension: 'month'
})

// 图表相关
const costTrendType = ref('total')
const viewMode = ref('summary')
const loading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(168)

// 图表引用
const costTrendChartRef = ref()
const costStructureChartRef = ref()
const capitalChartRef = ref()
const profitChartRef = ref()

// 汇总数据
const summaryData = ref([
  {
    period: '2025-01',
    warehouse: '主仓库',
    purchaseCost: 850000,
    storageCost: 45000,
    transportCost: 32000,
    laborCost: 28000,
    otherCost: 15000,
    totalCost: 970000,
    revenue: 1150000,
    profit: 180000,
    profitRate: 15.7
  },
  {
    period: '2024-12',
    warehouse: '主仓库',
    purchaseCost: 780000,
    storageCost: 42000,
    transportCost: 30000,
    laborCost: 26000,
    otherCost: 12000,
    totalCost: 890000,
    revenue: 1020000,
    profit: 130000,
    profitRate: 12.7
  },
  {
    period: '2024-11',
    warehouse: '主仓库',
    purchaseCost: 920000,
    storageCost: 48000,
    transportCost: 35000,
    laborCost: 30000,
    otherCost: 18000,
    totalCost: 1051000,
    revenue: 1200000,
    profit: 149000,
    profitRate: 12.4
  },
  {
    period: '2024-10',
    warehouse: '主仓库',
    purchaseCost: 750000,
    storageCost: 40000,
    transportCost: 28000,
    laborCost: 25000,
    otherCost: 10000,
    totalCost: 853000,
    revenue: 950000,
    profit: 97000,
    profitRate: 10.2
  },
  {
    period: '2024-09',
    warehouse: '主仓库',
    purchaseCost: 880000,
    storageCost: 46000,
    transportCost: 33000,
    laborCost: 29000,
    otherCost: 16000,
    totalCost: 1004000,
    revenue: 1080000,
    profit: 76000,
    profitRate: 7.0
  }
])

// 明细数据
const detailData = ref([
  {
    date: '2025-01-18',
    orderNo: 'IN202501180001',
    type: 'inbound',
    materialCode: 'M001',
    materialName: '钢板A型',
    quantity: 5000,
    unit: 'kg',
    unitCost: 45.50,
    totalCost: 227500,
    costCenter: 'purchase',
    department: '采购部',
    operator: '张三'
  },
  {
    date: '2025-01-18',
    orderNo: 'OUT202501180002',
    type: 'outbound',
    materialCode: 'M002',
    materialName: '塑料颗粒B型',
    quantity: 3000,
    unit: 'kg',
    unitCost: 12.80,
    totalCost: 38400,
    costCenter: 'storage',
    department: '仓储部',
    operator: '李四'
  },
  {
    date: '2025-01-17',
    orderNo: 'TR202501170001',
    type: 'transfer',
    materialCode: 'M003',
    materialName: '橡胶密封圈',
    quantity: 10000,
    unit: '个',
    unitCost: 2.50,
    totalCost: 25000,
    costCenter: 'transport',
    department: '物流部',
    operator: '王五'
  },
  {
    date: '2025-01-17',
    orderNo: 'IN202501170002',
    type: 'inbound',
    materialCode: 'M004',
    materialName: '铝合金型材',
    quantity: 800,
    unit: 'm',
    unitCost: 85.00,
    totalCost: 68000,
    costCenter: 'purchase',
    department: '采购部',
    operator: '赵六'
  },
  {
    date: '2025-01-16',
    orderNo: 'OUT202501160003',
    type: 'outbound',
    materialCode: 'M005',
    materialName: 'PVC管材',
    quantity: 1500,
    unit: 'm',
    unitCost: 18.50,
    totalCost: 27750,
    costCenter: 'storage',
    department: '仓储部',
    operator: '钱七'
  },
  {
    date: '2025-01-16',
    orderNo: 'IN202501160004',
    type: 'inbound',
    materialCode: 'M006',
    materialName: '不锈钢板',
    quantity: 3000,
    unit: 'kg',
    unitCost: 68.00,
    totalCost: 204000,
    costCenter: 'purchase',
    department: '采购部',
    operator: '孙八'
  },
  {
    date: '2025-01-15',
    orderNo: 'ST202501150001',
    type: 'stocktaking',
    materialCode: 'M007',
    materialName: '电子元件',
    quantity: 5000,
    unit: '个',
    unitCost: 5.60,
    totalCost: 28000,
    costCenter: 'labor',
    department: '仓储部',
    operator: '周九'
  },
  {
    date: '2025-01-15',
    orderNo: 'OUT202501150005',
    type: 'outbound',
    materialCode: 'M008',
    materialName: '包装纸箱',
    quantity: 2000,
    unit: '个',
    unitCost: 3.50,
    totalCost: 7000,
    costCenter: 'storage',
    department: '仓储部',
    operator: '吴十'
  },
  {
    date: '2025-01-14',
    orderNo: 'IN202501140006',
    type: 'inbound',
    materialCode: 'M009',
    materialName: '化工原料A',
    quantity: 10000,
    unit: 'kg',
    unitCost: 25.00,
    totalCost: 250000,
    costCenter: 'purchase',
    department: '采购部',
    operator: '郑十一'
  },
  {
    date: '2025-01-14',
    orderNo: 'TR202501140002',
    type: 'transfer',
    materialCode: 'M010',
    materialName: '润滑油',
    quantity: 500,
    unit: 'L',
    unitCost: 45.00,
    totalCost: 22500,
    costCenter: 'transport',
    department: '物流部',
    operator: '王十二'
  }
])

// 费用列表
const expenseList = ref([
  {
    id: '1',
    name: '仓储租金',
    amount: 125000,
    budget: 150000,
    percentage: 83,
    trend: 'down',
    changeRate: 5.2,
    color: '#409eff'
  },
  {
    id: '2',
    name: '人工工资',
    amount: 280000,
    budget: 300000,
    percentage: 93,
    trend: 'up',
    changeRate: 8.5,
    color: '#e6a23c'
  },
  {
    id: '3',
    name: '水电费用',
    amount: 35000,
    budget: 40000,
    percentage: 88,
    trend: 'up',
    changeRate: 12.3,
    color: '#e6a23c'
  },
  {
    id: '4',
    name: '设备折旧',
    amount: 45000,
    budget: 45000,
    percentage: 100,
    trend: 'down',
    changeRate: 0,
    color: '#f56c6c'
  },
  {
    id: '5',
    name: '运输费用',
    amount: 68000,
    budget: 80000,
    percentage: 85,
    trend: 'down',
    changeRate: 6.8,
    color: '#409eff'
  },
  {
    id: '6',
    name: '其他费用',
    amount: 22000,
    budget: 30000,
    percentage: 73,
    trend: 'down',
    changeRate: 15.6,
    color: '#67c23a'
  }
])

// 格式化数字
const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 获取类型颜色
const getTypeColor = (type: string) => {
  const colorMap: any = {
    inbound: 'success',
    outbound: 'warning',
    transfer: 'primary',
    stocktaking: 'info'
  }
  return colorMap[type] || ''
}

// 获取类型文本
const getTypeText = (type: string) => {
  const textMap: any = {
    inbound: '入库',
    outbound: '出库',
    transfer: '调拨',
    stocktaking: '盘点'
  }
  return textMap[type] || type
}

// 获取成本中心文本
const getCostCenterText = (center: string) => {
  const centerMap: any = {
    purchase: '采购成本',
    storage: '仓储成本',
    transport: '运输成本',
    labor: '人工成本'
  }
  return centerMap[center] || center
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
    if (['purchaseCost', 'storageCost', 'transportCost', 'laborCost', 
         'otherCost', 'totalCost', 'revenue', 'profit'].includes(column.property)) {
      const sum = values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)
      sums[index] = '¥' + formatNumber(sum)
    } else if (column.property === 'profitRate') {
      // 计算平均利润率
      const totalRevenue = data.reduce((sum: number, item: any) => sum + item.revenue, 0)
      const totalProfit = data.reduce((sum: number, item: any) => sum + item.profit, 0)
      const avgRate = totalRevenue > 0 ? (totalProfit / totalRevenue * 100).toFixed(1) : '0'
      sums[index] = avgRate + '%'
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// 初始化成本趋势图
const initCostTrendChart = () => {
  const chart = echarts.init(costTrendChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['采购成本', '仓储成本', '运输成本', '人工成本', '总成本']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: {
      type: 'value',
      name: '金额（万元）',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '采购成本',
        type: 'line',
        data: [85, 78, 92, 75, 88, 95, 82, 90, 86, 93, 89, 91],
        smooth: true
      },
      {
        name: '仓储成本',
        type: 'line',
        data: [4.5, 4.2, 4.8, 4.0, 4.6, 5.0, 4.3, 4.7, 4.5, 4.9, 4.6, 4.8],
        smooth: true
      },
      {
        name: '运输成本',
        type: 'line',
        data: [3.2, 3.0, 3.5, 2.8, 3.3, 3.6, 3.1, 3.4, 3.2, 3.5, 3.3, 3.4],
        smooth: true
      },
      {
        name: '人工成本',
        type: 'line',
        data: [2.8, 2.6, 3.0, 2.5, 2.9, 3.1, 2.7, 2.9, 2.8, 3.0, 2.9, 2.9],
        smooth: true
      },
      {
        name: '总成本',
        type: 'line',
        data: [97, 89, 105, 85, 100, 108, 92, 102, 98, 106, 101, 103],
        smooth: true,
        lineStyle: {
          width: 3
        },
        itemStyle: {
          color: '#f56c6c'
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化成本构成图
const initCostStructureChart = () => {
  const chart = echarts.init(costStructureChartRef.value)
  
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
        name: '成本构成',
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
          { value: 850000, name: '采购成本' },
          { value: 45000, name: '仓储成本' },
          { value: 32000, name: '运输成本' },
          { value: 28000, name: '人工成本' },
          { value: 15000, name: '其他成本' }
        ]
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化资金占用图
const initCapitalChart = () => {
  const chart = echarts.init(capitalChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['原材料', '半成品', '成品', '总占用']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      name: '金额（万元）'
    },
    series: [
      {
        name: '原材料',
        type: 'bar',
        stack: 'total',
        data: [320, 302, 341, 374, 390, 420],
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '半成品',
        type: 'bar',
        stack: 'total',
        data: [220, 182, 191, 234, 290, 310],
        itemStyle: {
          color: '#67c23a'
        }
      },
      {
        name: '成品',
        type: 'bar',
        stack: 'total',
        data: [150, 212, 201, 154, 190, 230],
        itemStyle: {
          color: '#e6a23c'
        }
      },
      {
        name: '总占用',
        type: 'line',
        data: [690, 696, 733, 762, 870, 960],
        itemStyle: {
          color: '#f56c6c'
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化盈亏分析图
const initProfitChart = () => {
  const chart = echarts.init(profitChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['收入', '成本', '利润']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: [
      {
        type: 'value',
        name: '金额（万元）',
        axisLabel: {
          formatter: '{value}'
        }
      },
      {
        type: 'value',
        name: '利润率（%）',
        axisLabel: {
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: '收入',
        type: 'bar',
        data: [115, 102, 120, 95, 108, 125],
        itemStyle: {
          color: '#67c23a'
        }
      },
      {
        name: '成本',
        type: 'bar',
        data: [97, 89, 105, 85, 100, 108],
        itemStyle: {
          color: '#f56c6c'
        }
      },
      {
        name: '利润',
        type: 'line',
        yAxisIndex: 1,
        data: [15.7, 12.7, 12.5, 10.5, 7.4, 13.6],
        smooth: true,
        itemStyle: {
          color: '#409eff'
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
    costCenter: '',
    dateRange: [],
    dimension: 'month'
  })
  handleSearch()
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看 ${row.period} 成本详情`)
}

const viewCostDetail = (row: any) => {
  ElMessage.info(`查看单据 ${row.orderNo} 成本详情`)
}

const handleSizeChange = () => {
  loadData()
}

const handleCurrentChange = () => {
  loadData()
}

const loadData = () => {
  // 加载数据
}

// 页面加载
onMounted(() => {
  nextTick(() => {
    initCostTrendChart()
    initCostStructureChart()
    initCapitalChart()
    initProfitChart()
  })
  loadData()
})
</script>

<style scoped lang="scss">
.financial-report {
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
    margin-bottom: 20px;
    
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
  
  .expense-card {
    .expense-item {
      padding: 16px;
      background: #f9fafb;
      border-radius: 8px;
      margin-bottom: 20px;
      
      .expense-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .expense-name {
          font-size: 16px;
          font-weight: 500;
          color: #1f2937;
        }
      }
      
      .expense-amount {
        font-size: 24px;
        font-weight: bold;
        color: #1f2937;
        margin-bottom: 12px;
      }
      
      .expense-detail {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        font-size: 14px;
        color: #6b7280;
      }
    }
  }
}
</style>