<template>
  <div class="custom-report">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">自定义报表</h1>
        <p class="page-description">灵活配置和生成个性化报表</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreateReport" :icon="Plus">
          新建报表
        </el-button>
        <el-button @click="handleRefresh" :icon="Refresh">
          刷新
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 左侧报表列表 -->
      <el-col :span="6">
        <el-card class="report-list-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>我的报表</span>
              <el-dropdown trigger="click">
                <el-icon style="cursor: pointer"><MoreFilled /></el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="handleImportReport">导入报表</el-dropdown-item>
                    <el-dropdown-item @click="handleExportAll">导出全部</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
          
          <div class="report-list">
            <div
              v-for="report in reportList"
              :key="report.id"
              :class="['report-item', { active: selectedReport?.id === report.id }]"
              @click="selectReport(report)"
            >
              <el-icon class="report-icon">
                <component :is="report.icon" />
              </el-icon>
              <div class="report-info">
                <div class="report-name">{{ report.name }}</div>
                <div class="report-desc">{{ report.description }}</div>
                <div class="report-meta">
                  <el-tag size="small" type="info">{{ report.type }}</el-tag>
                  <span class="update-time">{{ report.updateTime }}</span>
                </div>
              </div>
              <el-dropdown trigger="click" @command="handleReportCommand($event, report)">
                <el-icon class="report-more" @click.stop><More /></el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">编辑</el-dropdown-item>
                    <el-dropdown-item command="copy">复制</el-dropdown-item>
                    <el-dropdown-item command="export">导出</el-dropdown-item>
                    <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
          
          <div class="report-templates">
            <el-divider>报表模板</el-divider>
            <div class="template-grid">
              <div
                v-for="template in reportTemplates"
                :key="template.id"
                class="template-item"
                @click="useTemplate(template)"
              >
                <el-icon :size="24" :color="template.color">
                  <component :is="template.icon" />
                </el-icon>
                <span>{{ template.name }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧报表内容 -->
      <el-col :span="18">
        <el-card v-if="selectedReport" class="report-content-card" shadow="never">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <span class="report-title">{{ selectedReport.name }}</span>
                <el-button
                  v-if="!isEditMode"
                  type="text"
                  @click="enterEditMode"
                  :icon="Edit"
                >
                  编辑
                </el-button>
              </div>
              <div class="header-right">
                <template v-if="isEditMode">
                  <el-button @click="cancelEdit">取消</el-button>
                  <el-button type="primary" @click="saveReport">保存</el-button>
                </template>
                <template v-else>
                  <el-button @click="handleExportReport" :icon="Download">导出</el-button>
                  <el-button type="primary" @click="handleRunReport" :icon="VideoPlay">运行</el-button>
                </template>
              </div>
            </div>
          </template>

          <!-- 编辑模式 -->
          <div v-if="isEditMode" class="report-editor">
            <el-tabs v-model="activeTab">
              <!-- 数据源配置 -->
              <el-tab-pane label="数据源" name="datasource">
                <el-form label-width="100px">
                  <el-form-item label="数据表">
                    <el-select v-model="reportConfig.dataSource" placeholder="选择数据表" @change="handleTableChange">
                      <el-option label="库存表" value="inventory" />
                      <el-option label="入库单表" value="inbound" />
                      <el-option label="出库单表" value="outbound" />
                      <el-option label="物料表" value="material" />
                      <el-option label="供应商表" value="supplier" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="选择字段">
                    <el-transfer
                      v-model="reportConfig.selectedFields"
                      :data="availableFields"
                      :titles="['可选字段', '已选字段']"
                      filterable
                    />
                  </el-form-item>
                  <el-form-item label="关联表">
                    <el-button type="primary" plain @click="handleAddJoin">添加关联</el-button>
                    <div v-for="(join, index) in reportConfig.joins" :key="index" class="join-item">
                      <el-select v-model="join.table" placeholder="关联表" style="width: 150px">
                        <el-option label="物料表" value="material" />
                        <el-option label="供应商表" value="supplier" />
                      </el-select>
                      <el-select v-model="join.type" placeholder="关联类型" style="width: 120px">
                        <el-option label="内连接" value="inner" />
                        <el-option label="左连接" value="left" />
                      </el-select>
                      <el-input v-model="join.condition" placeholder="关联条件" style="width: 200px" />
                      <el-button type="danger" :icon="Delete" circle size="small" @click="removeJoin(index)" />
                    </div>
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 筛选条件 -->
              <el-tab-pane label="筛选条件" name="filter">
                <div class="filter-builder">
                  <div class="filter-toolbar">
                    <el-button type="primary" size="small" @click="addFilter">添加条件</el-button>
                    <el-button size="small" @click="addFilterGroup">添加组</el-button>
                  </div>
                  <div class="filter-list">
                    <div v-for="(filter, index) in reportConfig.filters" :key="index" class="filter-item">
                      <el-select v-model="filter.field" placeholder="字段" style="width: 150px">
                        <el-option
                          v-for="field in availableFields"
                          :key="field.key"
                          :label="field.label"
                          :value="field.key"
                        />
                      </el-select>
                      <el-select v-model="filter.operator" placeholder="操作符" style="width: 120px">
                        <el-option label="等于" value="=" />
                        <el-option label="不等于" value="!=" />
                        <el-option label="大于" value=">" />
                        <el-option label="小于" value="<" />
                        <el-option label="包含" value="like" />
                        <el-option label="在...之间" value="between" />
                      </el-select>
                      <el-input
                        v-if="filter.operator !== 'between'"
                        v-model="filter.value"
                        placeholder="值"
                        style="width: 200px"
                      />
                      <template v-else>
                        <el-input v-model="filter.value1" placeholder="开始值" style="width: 100px" />
                        <span style="margin: 0 5px">至</span>
                        <el-input v-model="filter.value2" placeholder="结束值" style="width: 100px" />
                      </template>
                      <el-button type="danger" :icon="Delete" circle size="small" @click="removeFilter(index)" />
                    </div>
                  </div>
                </div>
              </el-tab-pane>

              <!-- 分组排序 -->
              <el-tab-pane label="分组排序" name="groupSort">
                <el-form label-width="100px">
                  <el-form-item label="分组字段">
                    <el-select
                      v-model="reportConfig.groupBy"
                      multiple
                      placeholder="选择分组字段"
                      style="width: 100%"
                    >
                      <el-option
                        v-for="field in availableFields"
                        :key="field.key"
                        :label="field.label"
                        :value="field.key"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="聚合函数">
                    <div v-for="(agg, index) in reportConfig.aggregations" :key="index" class="agg-item">
                      <el-select v-model="agg.field" placeholder="字段" style="width: 150px">
                        <el-option
                          v-for="field in numericFields"
                          :key="field.key"
                          :label="field.label"
                          :value="field.key"
                        />
                      </el-select>
                      <el-select v-model="agg.function" placeholder="函数" style="width: 120px">
                        <el-option label="求和" value="sum" />
                        <el-option label="平均" value="avg" />
                        <el-option label="最大" value="max" />
                        <el-option label="最小" value="min" />
                        <el-option label="计数" value="count" />
                      </el-select>
                      <el-input v-model="agg.alias" placeholder="别名" style="width: 150px" />
                      <el-button type="danger" :icon="Delete" circle size="small" @click="removeAggregation(index)" />
                    </div>
                    <el-button type="primary" plain size="small" @click="addAggregation">添加聚合</el-button>
                  </el-form-item>
                  <el-form-item label="排序">
                    <div v-for="(sort, index) in reportConfig.orderBy" :key="index" class="sort-item">
                      <el-select v-model="sort.field" placeholder="字段" style="width: 200px">
                        <el-option
                          v-for="field in availableFields"
                          :key="field.key"
                          :label="field.label"
                          :value="field.key"
                        />
                      </el-select>
                      <el-radio-group v-model="sort.direction">
                        <el-radio label="asc">升序</el-radio>
                        <el-radio label="desc">降序</el-radio>
                      </el-radio-group>
                      <el-button type="danger" :icon="Delete" circle size="small" @click="removeSort(index)" />
                    </div>
                    <el-button type="primary" plain size="small" @click="addSort">添加排序</el-button>
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 图表配置 -->
              <el-tab-pane label="图表配置" name="chart">
                <el-form label-width="100px">
                  <el-form-item label="显示图表">
                    <el-switch v-model="reportConfig.showChart" />
                  </el-form-item>
                  <template v-if="reportConfig.showChart">
                    <el-form-item label="图表类型">
                      <el-select v-model="reportConfig.chartType" placeholder="选择图表类型">
                        <el-option label="柱状图" value="bar" />
                        <el-option label="折线图" value="line" />
                        <el-option label="饼图" value="pie" />
                        <el-option label="面积图" value="area" />
                        <el-option label="散点图" value="scatter" />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="X轴字段">
                      <el-select v-model="reportConfig.chartX" placeholder="选择X轴字段">
                        <el-option
                          v-for="field in availableFields"
                          :key="field.key"
                          :label="field.label"
                          :value="field.key"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="Y轴字段">
                      <el-select v-model="reportConfig.chartY" multiple placeholder="选择Y轴字段">
                        <el-option
                          v-for="field in numericFields"
                          :key="field.key"
                          :label="field.label"
                          :value="field.key"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="图表标题">
                      <el-input v-model="reportConfig.chartTitle" placeholder="输入图表标题" />
                    </el-form-item>
                  </template>
                </el-form>
              </el-tab-pane>
            </el-tabs>
          </div>

          <!-- 查看模式 - 显示报表结果 -->
          <div v-else class="report-result">
            <!-- 查询参数 -->
            <el-form v-if="selectedReport.hasParams" :model="queryParams" inline class="query-form">
              <el-form-item label="开始日期">
                <el-date-picker v-model="queryParams.startDate" type="date" placeholder="选择日期" />
              </el-form-item>
              <el-form-item label="结束日期">
                <el-date-picker v-model="queryParams.endDate" type="date" placeholder="选择日期" />
              </el-form-item>
              <el-form-item label="仓库">
                <el-select v-model="queryParams.warehouse" placeholder="选择仓库">
                  <el-option label="全部" value="" />
                  <el-option label="主仓库" value="WH001" />
                  <el-option label="原料仓库" value="WH002" />
                  <el-option label="成品仓库" value="WH003" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleRunReport">查询</el-button>
              </el-form-item>
            </el-form>

            <!-- 图表展示 -->
            <div v-if="showChart" ref="chartRef" class="report-chart"></div>

            <!-- 数据表格 -->
            <el-table :data="reportData" stripe v-loading="loading" style="width: 100%">
              <el-table-column
                v-for="column in reportColumns"
                :key="column.prop"
                :prop="column.prop"
                :label="column.label"
                :width="column.width"
                :min-width="column.minWidth"
                :align="column.align"
              >
                <template v-if="column.formatter" #default="{ row }">
                  {{ column.formatter(row[column.prop]) }}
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
          </div>
        </el-card>

        <!-- 空状态 -->
        <el-card v-else class="empty-card" shadow="never">
          <el-empty description="请选择或创建一个报表">
            <el-button type="primary" @click="handleCreateReport">创建报表</el-button>
          </el-empty>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import {
  Plus,
  Refresh,
  Edit,
  Delete,
  Download,
  VideoPlay,
  More,
  MoreFilled,
  DataAnalysis,
  Histogram,
  PieChart,
  TrendCharts,
  DataLine,
  Grid
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'

// 当前选中的报表
const selectedReport = ref<any>(null)
const isEditMode = ref(false)
const activeTab = ref('datasource')
const loading = ref(false)
const showChart = ref(false)

// 报表配置
const reportConfig = reactive({
  dataSource: '',
  selectedFields: [],
  joins: [],
  filters: [],
  groupBy: [],
  aggregations: [],
  orderBy: [],
  showChart: false,
  chartType: 'bar',
  chartX: '',
  chartY: [],
  chartTitle: ''
})

// 查询参数
const queryParams = reactive({
  startDate: '',
  endDate: '',
  warehouse: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 20
})
const total = ref(0)

// 图表引用
const chartRef = ref()

// 报表列表
const reportList = ref([
  {
    id: '1',
    name: '月度库存分析',
    description: '按月统计库存变化趋势',
    type: '库存报表',
    icon: 'DataAnalysis',
    hasParams: true,
    updateTime: '2025-01-18'
  },
  {
    id: '2',
    name: '物料进销存报表',
    description: '物料的入库、出库、库存统计',
    type: '进销存',
    icon: 'Histogram',
    hasParams: true,
    updateTime: '2025-01-17'
  },
  {
    id: '3',
    name: '供应商采购分析',
    description: '各供应商采购金额和数量统计',
    type: '采购报表',
    icon: 'PieChart',
    hasParams: false,
    updateTime: '2025-01-16'
  },
  {
    id: '4',
    name: '仓库作业效率',
    description: '各仓库作业效率对比分析',
    type: '效率报表',
    icon: 'TrendCharts',
    hasParams: true,
    updateTime: '2025-01-15'
  }
])

// 报表模板
const reportTemplates = ref([
  {
    id: 't1',
    name: '库存报表',
    icon: 'Grid',
    color: '#409eff'
  },
  {
    id: 't2',
    name: '销售报表',
    icon: 'TrendCharts',
    color: '#67c23a'
  },
  {
    id: 't3',
    name: '采购报表',
    icon: 'Histogram',
    color: '#e6a23c'
  },
  {
    id: 't4',
    name: '财务报表',
    icon: 'DataLine',
    color: '#f56c6c'
  }
])

// 可用字段
const availableFields = ref([
  { key: 'materialCode', label: '物料编码' },
  { key: 'materialName', label: '物料名称' },
  { key: 'quantity', label: '数量' },
  { key: 'unit', label: '单位' },
  { key: 'warehouse', label: '仓库' },
  { key: 'createTime', label: '创建时间' },
  { key: 'operator', label: '操作人' }
])

// 数值字段
const numericFields = computed(() => {
  return availableFields.value.filter(f => 
    ['quantity', 'amount', 'price', 'cost'].includes(f.key)
  )
})

// 报表数据
const reportData = ref([
  {
    materialCode: 'M001',
    materialName: '钢板A型',
    warehouse: '主仓库',
    inQuantity: 5000,
    outQuantity: 3200,
    currentStock: 1800,
    unit: 'kg',
    avgPrice: 45.50,
    totalValue: 81900
  },
  {
    materialCode: 'M002',
    materialName: '塑料颗粒B型',
    warehouse: '原料仓库',
    inQuantity: 8000,
    outQuantity: 5500,
    currentStock: 2500,
    unit: 'kg',
    avgPrice: 12.80,
    totalValue: 32000
  },
  {
    materialCode: 'M003',
    materialName: '橡胶密封圈',
    warehouse: '主仓库',
    inQuantity: 20000,
    outQuantity: 15000,
    currentStock: 5000,
    unit: '个',
    avgPrice: 2.50,
    totalValue: 12500
  }
])

// 报表列
const reportColumns = ref([
  { prop: 'materialCode', label: '物料编码', width: 120 },
  { prop: 'materialName', label: '物料名称', minWidth: 150 },
  { prop: 'warehouse', label: '仓库', width: 100 },
  { prop: 'inQuantity', label: '入库数量', width: 100, align: 'right' },
  { prop: 'outQuantity', label: '出库数量', width: 100, align: 'right' },
  { prop: 'currentStock', label: '当前库存', width: 100, align: 'right' },
  { prop: 'unit', label: '单位', width: 80 },
  { 
    prop: 'avgPrice', 
    label: '平均单价', 
    width: 100, 
    align: 'right',
    formatter: (val: number) => `¥${val.toFixed(2)}`
  },
  { 
    prop: 'totalValue', 
    label: '库存价值', 
    width: 120, 
    align: 'right',
    formatter: (val: number) => `¥${val.toLocaleString()}`
  }
])

// 选择报表
const selectReport = (report: any) => {
  selectedReport.value = report
  isEditMode.value = false
  showChart.value = report.id === '1' || report.id === '2' // 示例：部分报表显示图表
  if (showChart.value) {
    nextTick(() => {
      initChart()
    })
  }
}

// 进入编辑模式
const enterEditMode = () => {
  isEditMode.value = true
  // 加载当前报表配置
  loadReportConfig()
}

// 取消编辑
const cancelEdit = () => {
  isEditMode.value = false
}

// 保存报表
const saveReport = () => {
  ElMessage.success('报表保存成功')
  isEditMode.value = false
}

// 加载报表配置
const loadReportConfig = () => {
  // 模拟加载配置
  reportConfig.dataSource = 'inventory'
  reportConfig.selectedFields = ['materialCode', 'materialName', 'quantity']
  reportConfig.showChart = true
  reportConfig.chartType = 'bar'
}

// 处理表格变化
const handleTableChange = () => {
  // 根据选择的表更新可用字段
  ElMessage.info('字段列表已更新')
}

// 添加关联
const handleAddJoin = () => {
  reportConfig.joins.push({
    table: '',
    type: 'inner',
    condition: ''
  })
}

// 删除关联
const removeJoin = (index: number) => {
  reportConfig.joins.splice(index, 1)
}

// 添加筛选条件
const addFilter = () => {
  reportConfig.filters.push({
    field: '',
    operator: '=',
    value: '',
    value1: '',
    value2: ''
  })
}

// 删除筛选条件
const removeFilter = (index: number) => {
  reportConfig.filters.splice(index, 1)
}

// 添加筛选组
const addFilterGroup = () => {
  ElMessage.info('筛选组功能开发中')
}

// 添加聚合
const addAggregation = () => {
  reportConfig.aggregations.push({
    field: '',
    function: 'sum',
    alias: ''
  })
}

// 删除聚合
const removeAggregation = (index: number) => {
  reportConfig.aggregations.splice(index, 1)
}

// 添加排序
const addSort = () => {
  reportConfig.orderBy.push({
    field: '',
    direction: 'asc'
  })
}

// 删除排序
const removeSort = (index: number) => {
  reportConfig.orderBy.splice(index, 1)
}

// 创建报表
const handleCreateReport = () => {
  ElMessage.info('打开报表创建向导')
  isEditMode.value = true
  selectedReport.value = {
    id: 'new',
    name: '新建报表',
    description: '',
    type: '自定义',
    icon: 'DataAnalysis',
    hasParams: false,
    updateTime: new Date().toISOString().split('T')[0]
  }
}

// 运行报表
const handleRunReport = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('报表运行完成')
    if (showChart.value) {
      nextTick(() => {
        initChart()
      })
    }
  }, 1500)
}

// 导出报表
const handleExportReport = () => {
  ElMessage.success('正在导出报表...')
}

// 刷新
const handleRefresh = () => {
  ElMessage.success('刷新成功')
}

// 导入报表
const handleImportReport = () => {
  ElMessage.info('选择要导入的报表文件')
}

// 导出全部
const handleExportAll = () => {
  ElMessage.success('正在导出所有报表...')
}

// 使用模板
const useTemplate = (template: any) => {
  ElMessage.success(`使用模板：${template.name}`)
  handleCreateReport()
}

// 报表命令
const handleReportCommand = (command: string, report: any) => {
  switch(command) {
    case 'edit':
      selectReport(report)
      enterEditMode()
      break
    case 'copy':
      ElMessage.success(`复制报表：${report.name}`)
      break
    case 'export':
      ElMessage.success(`导出报表：${report.name}`)
      break
    case 'delete':
      ElMessageBox.confirm(
        `确定要删除报表"${report.name}"吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        ElMessage.success('删除成功')
      })
      break
  }
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  const chart = echarts.init(chartRef.value)
  
  const option = {
    title: {
      text: selectedReport.value?.name || '数据图表'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['入库数量', '出库数量', '当前库存']
    },
    xAxis: {
      type: 'category',
      data: reportData.value.map(item => item.materialName)
    },
    yAxis: {
      type: 'value',
      name: '数量'
    },
    series: [
      {
        name: '入库数量',
        type: 'bar',
        data: reportData.value.map(item => item.inQuantity)
      },
      {
        name: '出库数量',
        type: 'bar',
        data: reportData.value.map(item => item.outQuantity)
      },
      {
        name: '当前库存',
        type: 'line',
        data: reportData.value.map(item => item.currentStock)
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

// 分页处理
const handleSizeChange = () => {
  handleRunReport()
}

const handleCurrentChange = () => {
  handleRunReport()
}
</script>

<style scoped lang="scss">
.custom-report {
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
  
  .report-list-card {
    height: calc(100vh - 160px);
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    :deep(.el-card__body) {
      padding: 0;
      height: calc(100% - 56px);
      overflow-y: auto;
    }
    
    .report-list {
      .report-item {
        padding: 12px 16px;
        border-bottom: 1px solid #e5e7eb;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: background-color 0.3s;
        
        &:hover {
          background-color: #f9fafb;
        }
        
        &.active {
          background-color: #eff6ff;
          border-left: 3px solid #3b82f6;
        }
        
        .report-icon {
          font-size: 20px;
          color: #6b7280;
        }
        
        .report-info {
          flex: 1;
          
          .report-name {
            font-size: 14px;
            font-weight: 500;
            color: #1f2937;
            margin-bottom: 2px;
          }
          
          .report-desc {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 4px;
          }
          
          .report-meta {
            display: flex;
            align-items: center;
            gap: 8px;
            
            .update-time {
              font-size: 11px;
              color: #9ca3af;
            }
          }
        }
        
        .report-more {
          cursor: pointer;
          color: #6b7280;
        }
      }
    }
    
    .report-templates {
      padding: 16px;
      
      .template-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        margin-top: 12px;
        
        .template-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 16px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;
          
          &:hover {
            border-color: #3b82f6;
            background-color: #f0f9ff;
          }
          
          span {
            font-size: 12px;
            color: #6b7280;
          }
        }
      }
    }
  }
  
  .report-content-card,
  .empty-card {
    min-height: calc(100vh - 160px);
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .report-title {
          font-size: 18px;
          font-weight: 500;
        }
      }
      
      .header-right {
        display: flex;
        gap: 12px;
      }
    }
    
    .report-editor {
      .join-item,
      .filter-item,
      .agg-item,
      .sort-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      
      .filter-builder {
        .filter-toolbar {
          margin-bottom: 16px;
        }
      }
    }
    
    .report-result {
      .query-form {
        padding: 16px;
        background: #f9fafb;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      
      .report-chart {
        height: 400px;
        margin-bottom: 20px;
      }
      
      .pagination-container {
        display: flex;
        justify-content: center;
        margin-top: 20px;
      }
    }
  }
}
</style>