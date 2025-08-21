<template>
  <div class="operation-report">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">作业报表</h1>
        <p class="page-description">仓库作业效率分析与绩效统计</p>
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
          <el-statistic title="今日入库单" :value="todayStats.inbound">
            <template #suffix>单</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">已完成</span>
            <span class="stat-value">{{ todayStats.inboundCompleted }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="今日出库单" :value="todayStats.outbound">
            <template #suffix>单</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">已完成</span>
            <span class="stat-value">{{ todayStats.outboundCompleted }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="作业效率" :value="todayStats.efficiency">
            <template #suffix>%</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">较昨日</span>
            <span class="stat-value positive">+5.2%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <el-statistic title="人均处理量" :value="todayStats.avgHandling">
            <template #suffix>件/人</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">目标值</span>
            <span class="stat-value">500</span>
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
        <el-form-item label="作业类型">
          <el-select v-model="searchForm.operationType" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="入库作业" value="inbound" />
            <el-option label="出库作业" value="outbound" />
            <el-option label="盘点作业" value="stocktaking" />
            <el-option label="调拨作业" value="transfer" />
          </el-select>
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
        <el-form-item label="操作员">
          <el-select v-model="searchForm.operator" placeholder="全部操作员" clearable style="width: 120px">
            <el-option label="张三" value="user1" />
            <el-option label="李四" value="user2" />
            <el-option label="王五" value="user3" />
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
              <span>作业量趋势</span>
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button label="hour">时</el-radio-button>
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
            <span>作业类型分布</span>
          </template>
          <div ref="typeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>员工作业效率</span>
          </template>
          <div ref="efficiencyChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>时段作业分布</span>
          </template>
          <div ref="hourChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 作业明细 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>作业明细</span>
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
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column prop="inboundCount" label="入库单数" width="110" align="right" />
        <el-table-column prop="inboundQty" label="入库数量" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.inboundQty) }}
          </template>
        </el-table-column>
        <el-table-column prop="outboundCount" label="出库单数" width="110" align="right" />
        <el-table-column prop="outboundQty" label="出库数量" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.outboundQty) }}
          </template>
        </el-table-column>
        <el-table-column prop="stocktakingCount" label="盘点单数" width="110" align="right" />
        <el-table-column prop="transferCount" label="调拨单数" width="110" align="right" />
        <el-table-column prop="totalOrders" label="总单数" min-width="100" align="right" />
        <el-table-column prop="completionRate" label="完成率" width="120" align="right">
          <template #default="{ row }">
            <el-progress
              :percentage="row.completionRate"
              :stroke-width="10"
              :color="getProgressColor(row.completionRate)"
              style="width: 80px"
            />
          </template>
        </el-table-column>
        <el-table-column prop="avgTime" label="平均用时" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.avgTime }}分钟
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDayDetail(row)">详情</el-button>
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
        <el-table-column prop="orderNo" label="单据号" width="160" />
        <el-table-column prop="orderType" label="作业类型" width="110">
          <template #default="{ row }">
            <el-tag :type="getOrderTypeColor(row.orderType)" size="small">
              {{ getOrderTypeText(row.orderType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column prop="startTime" label="开始时间" width="170" />
        <el-table-column prop="endTime" label="结束时间" width="170" />
        <el-table-column prop="duration" label="用时" width="100">
          <template #default="{ row }">
            {{ row.duration }}分钟
          </template>
        </el-table-column>
        <el-table-column prop="itemCount" label="明细行数" width="110" align="right" />
        <el-table-column prop="totalQty" label="总数量" min-width="110" align="right">
          <template #default="{ row }">
            {{ formatNumber(row.totalQty) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="efficiency" label="效率评分" min-width="150">
          <template #default="{ row }">
            <el-rate v-model="row.efficiency" disabled size="small" :max="5" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewOrderDetail(row)">详情</el-button>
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

// 今日统计
const todayStats = reactive({
  inbound: 156,
  inboundCompleted: 142,
  outbound: 238,
  outboundCompleted: 225,
  efficiency: 92.5,
  avgHandling: 486
})

// 搜索表单
const searchForm = reactive({
  warehouseId: '',
  operationType: '',
  dateRange: [],
  operator: ''
})

// 图表相关
const trendType = ref('day')
const viewMode = ref('summary')
const loading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(85)

// 图表引用
const trendChartRef = ref()
const typeChartRef = ref()
const efficiencyChartRef = ref()
const hourChartRef = ref()

// 汇总数据
const summaryData = ref([
  {
    date: '2025-01-18',
    warehouse: '主仓库',
    inboundCount: 45,
    inboundQty: 12500,
    outboundCount: 68,
    outboundQty: 18600,
    stocktakingCount: 5,
    transferCount: 8,
    totalOrders: 126,
    completionRate: 95,
    avgTime: 28
  },
  {
    date: '2025-01-17',
    warehouse: '主仓库',
    inboundCount: 52,
    inboundQty: 14200,
    outboundCount: 75,
    outboundQty: 20500,
    stocktakingCount: 3,
    transferCount: 10,
    totalOrders: 140,
    completionRate: 92,
    avgTime: 30
  },
  {
    date: '2025-01-16',
    warehouse: '主仓库',
    inboundCount: 38,
    inboundQty: 10300,
    outboundCount: 62,
    outboundQty: 16800,
    stocktakingCount: 6,
    transferCount: 7,
    totalOrders: 113,
    completionRate: 88,
    avgTime: 32
  },
  {
    date: '2025-01-15',
    warehouse: '主仓库',
    inboundCount: 41,
    inboundQty: 11200,
    outboundCount: 70,
    outboundQty: 19000,
    stocktakingCount: 4,
    transferCount: 9,
    totalOrders: 124,
    completionRate: 94,
    avgTime: 29
  }
])

// 明细数据
const detailData = ref([
  {
    orderNo: 'IN202501180001',
    orderType: 'inbound',
    warehouse: '主仓库',
    operator: '张三',
    startTime: '2025-01-18 08:30:00',
    endTime: '2025-01-18 09:15:00',
    duration: 45,
    itemCount: 15,
    totalQty: 3500,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'OUT202501180002',
    orderType: 'outbound',
    warehouse: '主仓库',
    operator: '李四',
    startTime: '2025-01-18 09:00:00',
    endTime: '2025-01-18 09:35:00',
    duration: 35,
    itemCount: 20,
    totalQty: 4800,
    status: 'completed',
    efficiency: 5
  },
  {
    orderNo: 'ST202501180003',
    orderType: 'stocktaking',
    warehouse: '主仓库',
    operator: '王五',
    startTime: '2025-01-18 10:00:00',
    endTime: '2025-01-18 11:30:00',
    duration: 90,
    itemCount: 50,
    totalQty: 8000,
    status: 'processing',
    efficiency: 3
  },
  {
    orderNo: 'OUT202501180004',
    orderType: 'outbound',
    warehouse: '原料仓库',
    operator: '赵六',
    startTime: '2025-01-18 10:15:00',
    endTime: '2025-01-18 10:45:00',
    duration: 30,
    itemCount: 12,
    totalQty: 2800,
    status: 'completed',
    efficiency: 5
  },
  {
    orderNo: 'IN202501180005',
    orderType: 'inbound',
    warehouse: '成品仓库',
    operator: '钱七',
    startTime: '2025-01-18 11:00:00',
    endTime: '2025-01-18 11:50:00',
    duration: 50,
    itemCount: 18,
    totalQty: 4200,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'TR202501180006',
    orderType: 'transfer',
    warehouse: '主仓库',
    operator: '孙八',
    startTime: '2025-01-18 13:00:00',
    endTime: '2025-01-18 13:40:00',
    duration: 40,
    itemCount: 8,
    totalQty: 1500,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'OUT202501180007',
    orderType: 'outbound',
    warehouse: '主仓库',
    operator: '周九',
    startTime: '2025-01-18 14:00:00',
    endTime: '2025-01-18 14:25:00',
    duration: 25,
    itemCount: 10,
    totalQty: 2200,
    status: 'completed',
    efficiency: 5
  },
  {
    orderNo: 'IN202501180008',
    orderType: 'inbound',
    warehouse: '原料仓库',
    operator: '吴十',
    startTime: '2025-01-18 14:30:00',
    endTime: '2025-01-18 15:20:00',
    duration: 50,
    itemCount: 22,
    totalQty: 5600,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'ST202501180009',
    orderType: 'stocktaking',
    warehouse: '成品仓库',
    operator: '郑十一',
    startTime: '2025-01-18 15:00:00',
    endTime: '2025-01-18 16:00:00',
    duration: 60,
    itemCount: 35,
    totalQty: 6500,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'OUT202501180010',
    orderType: 'outbound',
    warehouse: '主仓库',
    operator: '王十二',
    startTime: '2025-01-18 15:30:00',
    endTime: '2025-01-18 16:10:00',
    duration: 40,
    itemCount: 16,
    totalQty: 3800,
    status: 'completed',
    efficiency: 4
  },
  {
    orderNo: 'IN202501180011',
    orderType: 'inbound',
    warehouse: '主仓库',
    operator: '张三',
    startTime: '2025-01-18 16:00:00',
    endTime: '2025-01-18 16:35:00',
    duration: 35,
    itemCount: 14,
    totalQty: 3200,
    status: 'completed',
    efficiency: 5
  },
  {
    orderNo: 'TR202501180012',
    orderType: 'transfer',
    warehouse: '原料仓库',
    operator: '李四',
    startTime: '2025-01-18 16:30:00',
    endTime: '2025-01-18 17:00:00',
    duration: 30,
    itemCount: 6,
    totalQty: 1800,
    status: 'processing',
    efficiency: 4
  }
])


// 格式化数字
const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 获取进度条颜色
const getProgressColor = (percentage: number) => {
  if (percentage >= 90) return '#67c23a'
  if (percentage >= 70) return '#e6a23c'
  return '#f56c6c'
}

// 获取订单类型颜色
const getOrderTypeColor = (type: string) => {
  const colorMap = {
    inbound: 'success',
    outbound: 'warning',
    stocktaking: 'primary',
    transfer: 'info'
  }
  return colorMap[type] || ''
}

// 获取订单类型文本
const getOrderTypeText = (type: string) => {
  const textMap = {
    inbound: '入库',
    outbound: '出库',
    stocktaking: '盘点',
    transfer: '调拨'
  }
  return textMap[type] || type
}

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap = {
    completed: 'success',
    processing: 'primary',
    pending: 'warning',
    cancelled: 'info'
  }
  return typeMap[status] || ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const textMap = {
    completed: '已完成',
    processing: '处理中',
    pending: '待处理',
    cancelled: '已取消'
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
    if (['inboundCount', 'inboundQty', 'outboundCount', 'outboundQty', 
         'stocktakingCount', 'transferCount', 'totalOrders'].includes(column.property)) {
      const sum = values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)
      sums[index] = column.property.includes('Qty') ? formatNumber(sum) : sum.toString()
    } else if (column.property === 'completionRate') {
      const avg = values.reduce((prev, curr) => prev + curr, 0) / values.length
      sums[index] = avg.toFixed(1) + '%'
    } else if (column.property === 'avgTime') {
      const avg = values.reduce((prev, curr) => prev + curr, 0) / values.length
      sums[index] = avg.toFixed(0) + '分钟'
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// 初始化作业量趋势图
const initTrendChart = () => {
  const chart = echarts.init(trendChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['入库', '出库', '盘点', '调拨']
    },
    xAxis: {
      type: 'category',
      data: ['1日', '2日', '3日', '4日', '5日', '6日', '7日']
    },
    yAxis: {
      type: 'value',
      name: '单数'
    },
    series: [
      {
        name: '入库',
        type: 'line',
        data: [45, 52, 38, 41, 48, 55, 42],
        smooth: true
      },
      {
        name: '出库',
        type: 'line',
        data: [68, 75, 62, 70, 78, 82, 71],
        smooth: true
      },
      {
        name: '盘点',
        type: 'line',
        data: [5, 3, 6, 4, 5, 3, 4],
        smooth: true
      },
      {
        name: '调拨',
        type: 'line',
        data: [8, 10, 7, 9, 11, 8, 9],
        smooth: true
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化作业类型分布图
const initTypeChart = () => {
  const chart = echarts.init(typeChartRef.value)
  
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
        name: '作业类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 335, name: '入库作业' },
          { value: 510, name: '出库作业' },
          { value: 35, name: '盘点作业' },
          { value: 65, name: '调拨作业' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化员工效率图
const initEfficiencyChart = () => {
  const chart = echarts.init(efficiencyChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['张三', '李四', '王五', '赵六', '钱七', '孙八']
    },
    yAxis: {
      type: 'value',
      name: '单数/小时'
    },
    series: [
      {
        type: 'bar',
        data: [
          { value: 12, itemStyle: { color: '#67c23a' } },
          { value: 11, itemStyle: { color: '#67c23a' } },
          { value: 10, itemStyle: { color: '#409eff' } },
          { value: 9, itemStyle: { color: '#409eff' } },
          { value: 8, itemStyle: { color: '#e6a23c' } },
          { value: 7, itemStyle: { color: '#e6a23c' } }
        ],
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 初始化时段分布图
const initHourChart = () => {
  const chart = echarts.init(hourChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
    },
    yAxis: {
      type: 'value',
      name: '作业量'
    },
    series: [
      {
        type: 'bar',
        data: [25, 45, 52, 48, 20, 35, 42, 50, 45, 30],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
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
    operationType: '',
    dateRange: [],
    operator: ''
  })
  handleSearch()
}

const viewDayDetail = (row: any) => {
  ElMessage.info(`查看 ${row.date} 详情`)
}

const viewOrderDetail = (row: any) => {
  ElMessage.info(`查看订单 ${row.orderNo} 详情`)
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
    initTypeChart()
    initEfficiencyChart()
    initHourChart()
  })
  loadData()
})
</script>

<style scoped lang="scss">
.operation-report {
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
}
</style>