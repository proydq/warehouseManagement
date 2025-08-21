<template>
  <div class="stock-taking-reports">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">盘点报告</h1>
        <p class="page-description">盘点结果分析、差异统计和趋势报告</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="generateReportDialogVisible = true">
          <el-icon><Plus /></el-icon>
          生成报告
        </el-button>
        <el-button @click="exportAllReports">
          <el-icon><Download /></el-icon>
          批量导出
        </el-button>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#409EFF"><DataAnalysis /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ reportStats.totalReports }}</div>
              <div class="stat-label">报告总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#67C23A"><SuccessFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ reportStats.completedCount }}</div>
              <div class="stat-label">已完成盘点</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#E6A23C"><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">¥{{ reportStats.totalVarianceAmount.toLocaleString() }}</div>
              <div class="stat-label">差异金额</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon color="#F56C6C"><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ reportStats.accuracyRate }}%</div>
              <div class="stat-label">盘点准确率</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 图表分析 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card title="差异趋势分析">
          <div ref="varianceTrendChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="盘点类型分布">
          <div ref="typeDistributionChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="24">
        <el-card title="差异金额分析">
          <div ref="varianceAmountChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="报告名称">
          <el-input v-model="searchForm.reportName" placeholder="请输入报告名称" clearable />
        </el-form-item>
        <el-form-item label="盘点类型">
          <el-select v-model="searchForm.countType" placeholder="请选择盘点类型" clearable>
            <el-option label="全盘" value="full" />
            <el-option label="循环盘点" value="cycle" />
            <el-option label="抽盘" value="random" />
            <el-option label="动态盘点" value="dynamic" />
            <el-option label="零库存盘点" value="zero" />
          </el-select>
        </el-form-item>
        <el-form-item label="报告状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="已生成" value="generated" />
            <el-option label="已审核" value="reviewed" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="生成时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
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

    <!-- 报告列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>报告列表</span>
          <div>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="reportList" style="width: 100%" v-loading="loading">
        <el-table-column prop="reportName" label="报告名称" min-width="200">
          <template #default="{ row }">
            <div class="report-info">
              <div class="name">{{ row.reportName }}</div>
              <div class="description">{{ row.description }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="countType" label="盘点类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getCountTypeTagType(row.countType)">
              {{ getCountTypeText(row.countType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="countDate" label="盘点日期" width="120" />
        <el-table-column prop="totalItems" label="盘点商品数" width="120" align="right" />
        <el-table-column prop="varianceCount" label="差异商品数" width="120" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.varianceCount > 0 }">
              {{ row.varianceCount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="varianceAmount" label="差异金额" width="120" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.varianceAmount !== 0 }">
              ¥{{ row.varianceAmount.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="accuracyRate" label="准确率" width="100" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.accuracyRate"
              :stroke-width="8"
              :show-text="true"
              :color="getAccuracyColor(row.accuracyRate)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="生成时间" width="120" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewReport(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button link type="success" @click="exportReport(row)">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-button link type="warning" @click="printReport(row)">
              <el-icon><Printer /></el-icon>
              打印
            </el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button link>
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="archive">归档</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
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

    <!-- 生成报告对话框 -->
    <el-dialog
      v-model="generateReportDialogVisible"
      title="生成盘点报告"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="reportForm" ref="reportFormRef" :rules="reportRules" label-width="120px">
        <el-form-item label="报告名称" prop="reportName">
          <el-input v-model="reportForm.reportName" placeholder="请输入报告名称" />
        </el-form-item>
        <el-form-item label="报告描述" prop="description">
          <el-input
            v-model="reportForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入报告描述"
          />
        </el-form-item>
        <el-form-item label="选择盘点计划" prop="countPlanId">
          <el-select v-model="reportForm.countPlanId" placeholder="请选择盘点计划" style="width: 100%">
            <el-option
              v-for="plan in countPlans"
              :key="plan.id"
              :label="plan.planName"
              :value="plan.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="报告类型" prop="reportType">
          <el-radio-group v-model="reportForm.reportType">
            <el-radio label="summary">汇总报告</el-radio>
            <el-radio label="detail">详细报告</el-radio>
            <el-radio label="variance">差异报告</el-radio>
            <el-radio label="analysis">分析报告</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="包含内容">
          <el-checkbox-group v-model="reportForm.includeContent">
            <el-checkbox label="summary">盘点汇总</el-checkbox>
            <el-checkbox label="variance">差异明细</el-checkbox>
            <el-checkbox label="analysis">趋势分析</el-checkbox>
            <el-checkbox label="suggestions">改进建议</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="导出格式">
          <el-checkbox-group v-model="reportForm.exportFormats">
            <el-checkbox label="excel">Excel</el-checkbox>
            <el-checkbox label="pdf">PDF</el-checkbox>
            <el-checkbox label="word">Word</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="generateReportDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleGenerateReport" :loading="generateLoading">
            生成报告
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 报告详情对话框 -->
    <el-dialog
      v-model="reportDetailDialogVisible"
      title="报告详情"
      width="1200px"
      :close-on-click-modal="false"
    >
      <div v-if="currentReport" class="report-detail">
        <!-- 报告头部信息 -->
        <div class="report-header">
          <h2>{{ currentReport.reportName }}</h2>
          <div class="report-meta">
            <el-tag>{{ getCountTypeText(currentReport.countType) }}</el-tag>
            <span class="meta-item">生成时间: {{ currentReport.createTime }}</span>
            <span class="meta-item">盘点日期: {{ currentReport.countDate }}</span>
          </div>
        </div>

        <!-- 报告概要 -->
        <el-row :gutter="20" class="report-summary">
          <el-col :span="8">
            <div class="summary-item">
              <div class="label">总计商品数</div>
              <div class="value">{{ currentReport.totalItems }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="summary-item">
              <div class="label">差异商品数</div>
              <div class="value error">{{ currentReport.varianceCount }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="summary-item">
              <div class="label">盘点准确率</div>
              <div class="value success">{{ currentReport.accuracyRate }}%</div>
            </div>
          </el-col>
        </el-row>

        <!-- 差异明细表 -->
        <el-table :data="currentReport.varianceDetails" style="width: 100%; margin-top: 20px;">
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="200" />
          <el-table-column prop="location" label="库位" width="100" />
          <el-table-column prop="bookQty" label="账面数量" width="100" align="right" />
          <el-table-column prop="actualQty" label="实盘数量" width="100" align="right" />
          <el-table-column prop="varianceQty" label="差异数量" width="100" align="right">
            <template #default="{ row }">
              <span :class="{ 'text-success': row.varianceQty > 0, 'text-danger': row.varianceQty < 0 }">
                {{ row.varianceQty > 0 ? '+' : '' }}{{ row.varianceQty }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="varianceAmount" label="差异金额" width="120" align="right">
            <template #default="{ row }">
              <span :class="{ 'text-success': row.varianceAmount > 0, 'text-danger': row.varianceAmount < 0 }">
                {{ row.varianceAmount > 0 ? '+' : '' }}¥{{ Math.abs(row.varianceAmount).toLocaleString() }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="差异原因" width="150" />
        </el-table>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="reportDetailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="exportReport(currentReport)">
            <el-icon><Download /></el-icon>
            导出报告
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  Plus,
  Download,
  DataAnalysis,
  SuccessFilled,
  Warning,
  TrendCharts,
  Search,
  RefreshRight,
  Refresh,
  View,
  Printer,
  ArrowDown
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 图表引用
const varianceTrendChartRef = ref<HTMLDivElement>()
const typeDistributionChartRef = ref<HTMLDivElement>()
const varianceAmountChartRef = ref<HTMLDivElement>()

// 表单引用
const reportFormRef = ref<FormInstance>()

// 响应式数据
const loading = ref(false)
const generateLoading = ref(false)
const generateReportDialogVisible = ref(false)
const reportDetailDialogVisible = ref(false)

// 统计数据
const reportStats = reactive({
  totalReports: 24,
  completedCount: 22,
  totalVarianceAmount: 8650,
  accuracyRate: 96.8
})

// 查询表单
const searchForm = reactive({
  reportName: '',
  countType: '',
  status: '',
  dateRange: null as any
})

// 生成报告表单
const reportForm = reactive({
  reportName: '',
  description: '',
  countPlanId: '',
  reportType: 'summary',
  includeContent: ['summary', 'variance'],
  exportFormats: ['excel']
})

// 表单验证规则
const reportRules = {
  reportName: [{ required: true, message: '请输入报告名称', trigger: 'blur' }],
  countPlanId: [{ required: true, message: '请选择盘点计划', trigger: 'change' }],
  reportType: [{ required: true, message: '请选择报告类型', trigger: 'change' }]
}

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 当前报告
const currentReport = ref<any>(null)

// 盘点计划列表
const countPlans = ref([
  { id: '1', planName: '2024年1月全盘计划' },
  { id: '2', planName: '2024年Q1循环盘点' },
  { id: '3', planName: '高价值物料专项盘点' }
])

// 报告列表
const reportList = ref([
  {
    id: '1',
    reportName: '2024年1月全盘报告',
    description: '2024年1月全盘盘点结果汇总报告',
    countType: 'full',
    countDate: '2024-01-15',
    totalItems: 1250,
    varianceCount: 28,
    varianceAmount: -2350,
    accuracyRate: 97.8,
    status: 'generated',
    createTime: '2024-01-16',
    varianceDetails: [
      {
        materialCode: 'MAT001',
        materialName: '标准螺丝 M8*20',
        location: 'A-01-01',
        bookQty: 1000,
        actualQty: 995,
        varianceQty: -5,
        varianceAmount: -25,
        reason: '损耗'
      },
      {
        materialCode: 'MAT002',
        materialName: '不锈钢板 2*1000*2000',
        location: 'B-02-03',
        bookQty: 50,
        actualQty: 52,
        varianceQty: 2,
        varianceAmount: 800,
        reason: '入库未及时录入'
      }
    ]
  },
  {
    id: '2',
    reportName: 'Q1循环盘点报告',
    description: '第一季度循环盘点汇总分析',
    countType: 'cycle',
    countDate: '2024-03-31',
    totalItems: 450,
    varianceCount: 12,
    varianceAmount: 1200,
    accuracyRate: 97.3,
    status: 'reviewed',
    createTime: '2024-04-01',
    varianceDetails: []
  },
  {
    id: '3',
    reportName: '高价值物料专项盘点',
    description: '针对高价值物料的专项盘点分析报告',
    countType: 'random',
    countDate: '2024-04-10',
    totalItems: 180,
    varianceCount: 3,
    varianceAmount: -450,
    accuracyRate: 98.3,
    status: 'archived',
    createTime: '2024-04-11',
    varianceDetails: []
  }
])

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initVarianceTrendChart()
    initTypeDistributionChart()
    initVarianceAmountChart()
  })
}

// 差异趋势图表
const initVarianceTrendChart = () => {
  if (!varianceTrendChartRef.value) return
  
  const chart = echarts.init(varianceTrendChartRef.value)
  const option = {
    title: {
      text: '',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['差异数量', '差异金额']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '金额(元)',
        position: 'right'
      }
    ],
    series: [
      {
        name: '差异数量',
        type: 'line',
        data: [28, 15, 12, 8, 18, 22],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '差异金额',
        type: 'bar',
        yAxisIndex: 1,
        data: [2350, 1200, 800, 450, 1800, 2100],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  chart.setOption(option)
}

// 盘点类型分布图表
const initTypeDistributionChart = () => {
  if (!typeDistributionChartRef.value) return
  
  const chart = echarts.init(typeDistributionChartRef.value)
  const option = {
    title: {
      text: '',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 8, name: '全盘' },
          { value: 12, name: '循环盘点' },
          { value: 6, name: '抽盘' },
          { value: 4, name: '动态盘点' },
          { value: 2, name: '零库存盘点' }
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
}

// 差异金额分析图表
const initVarianceAmountChart = () => {
  if (!varianceAmountChartRef.value) return
  
  const chart = echarts.init(varianceAmountChartRef.value)
  const option = {
    title: {
      text: '',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['盈余', '亏损']
    },
    xAxis: {
      type: 'category',
      data: ['原材料', '半成品', '成品', '包装材料', '辅助材料', '工具']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '盈余',
        type: 'bar',
        stack: '总量',
        data: [1200, 800, 1500, 400, 600, 300],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '亏损',
        type: 'bar',
        stack: '总量',
        data: [-800, -1200, -900, -300, -400, -200],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
  chart.setOption(option)
}

// 获取盘点类型文本
const getCountTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    full: '全盘',
    cycle: '循环盘点',
    random: '抽盘',
    dynamic: '动态盘点',
    zero: '零库存盘点'
  }
  return typeMap[type] || type
}

// 获取盘点类型标签类型
const getCountTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    full: 'danger',
    cycle: 'primary',
    random: 'warning',
    dynamic: 'success',
    zero: 'info'
  }
  return typeMap[type] || ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    generated: '已生成',
    reviewed: '已审核',
    archived: '已归档'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    generated: 'primary',
    reviewed: 'success',
    archived: 'info'
  }
  return typeMap[status] || ''
}

// 获取准确率颜色
const getAccuracyColor = (rate: number) => {
  if (rate >= 98) return '#67C23A'
  if (rate >= 95) return '#E6A23C'
  return '#F56C6C'
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    reportName: '',
    countType: '',
    status: '',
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
    pagination.total = reportList.value.length
    loading.value = false
  }, 500)
}

// 生成报告
const handleGenerateReport = () => {
  reportFormRef.value?.validate((valid) => {
    if (valid) {
      generateLoading.value = true
      setTimeout(() => {
        ElMessage.success('报告生成成功')
        generateReportDialogVisible.value = false
        generateLoading.value = false
        refreshData()
      }, 2000)
    }
  })
}

// 查看报告
const viewReport = (report: any) => {
  currentReport.value = report
  reportDetailDialogVisible.value = true
}

// 导出报告
const exportReport = (report: any) => {
  ElMessage.success(`正在导出报告: ${report.reportName}`)
}

// 打印报告
const printReport = (report: any) => {
  ElMessage.success(`正在打印报告: ${report.reportName}`)
}

// 批量导出
const exportAllReports = () => {
  ElMessageBox.confirm('确定要批量导出所有报告吗？', '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('正在批量导出报告...')
  })
}

// 更多操作
const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'archive':
      ElMessage.success(`已归档报告: ${row.reportName}`)
      break
    case 'delete':
      ElMessageBox.confirm(`确定要删除报告"${row.reportName}"吗？`, '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success('删除成功')
        refreshData()
      })
      break
  }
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
.stock-taking-reports {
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

  .stats-overview {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      
      .stat-icon {
        margin-right: 16px;
        
        .el-icon {
          font-size: 32px;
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
  }

  .report-info {
    .name {
      font-weight: 500;
      color: #1f2937;
    }
    
    .description {
      font-size: 12px;
      color: #6b7280;
      margin-top: 4px;
    }
  }

  .text-success {
    color: #67c23a;
  }

  .text-danger {
    color: #f56c6c;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .report-detail {
    .report-header {
      margin-bottom: 20px;
      
      h2 {
        margin: 0 0 12px 0;
        color: #1f2937;
      }
      
      .report-meta {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .meta-item {
          color: #6b7280;
          font-size: 14px;
        }
      }
    }
    
    .report-summary {
      margin-bottom: 20px;
      
      .summary-item {
        text-align: center;
        padding: 20px;
        background: #f9fafb;
        border-radius: 8px;
        
        .label {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        
        .value {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          
          &.success {
            color: #67c23a;
          }
          
          &.error {
            color: #f56c6c;
          }
        }
      }
    }
  }
}
</style>