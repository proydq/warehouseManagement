<template>
  <div class="transfer-execution">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">调拨执行</h1>
        <p class="page-description">调拨任务的执行和跟踪管理</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="startBatchTransfer" :disabled="selectedTasks.length === 0">
          <el-icon><VideoPlay /></el-icon>
          批量开始 ({{ selectedTasks.length }})
        </el-button>
        <el-button @click="exportTasks">
          <el-icon><Download /></el-icon>
          导出任务
        </el-button>
      </div>
    </div>

    <!-- 执行状态概览 -->
    <div class="execution-overview">
      <el-row :gutter="20">
        <el-col :span="4">
          <div class="status-card pending">
            <div class="status-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.pending }}</div>
              <div class="status-label">待执行</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="status-card processing">
            <div class="status-icon">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.processing }}</div>
              <div class="status-label">执行中</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="status-card in_transit">
            <div class="status-icon">
              <el-icon><Van /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.in_transit }}</div>
              <div class="status-label">在途中</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="status-card completed">
            <div class="status-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.completed }}</div>
              <div class="status-label">已完成</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="status-card exception">
            <div class="status-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.exception }}</div>
              <div class="status-label">异常</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="status-card cancelled">
            <div class="status-icon">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="status-content">
              <div class="status-value">{{ statusStats.cancelled }}</div>
              <div class="status-label">已取消</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 实时监控图表 -->
    <el-row :gutter="20" class="monitor-charts">
      <el-col :span="12">
        <el-card title="执行进度趋势">
          <div ref="progressChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="异常分析">
          <div ref="exceptionChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="调拨单号">
          <el-input v-model="searchForm.transferNo" placeholder="请输入调拨单号" clearable />
        </el-form-item>
        <el-form-item label="执行状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待执行" value="pending" />
            <el-option label="执行中" value="processing" />
            <el-option label="在途中" value="in_transit" />
            <el-option label="已完成" value="completed" />
            <el-option label="异常" value="exception" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择优先级" clearable>
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行人">
          <el-select v-model="searchForm.executor" placeholder="请选择执行人" clearable>
            <el-option label="张三" value="zhangsan" />
            <el-option label="李四" value="lisi" />
            <el-option label="王五" value="wangwu" />
          </el-select>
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

    <!-- 执行任务列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>执行任务列表</span>
          <div>
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="list">列表视图</el-radio-button>
              <el-radio-button label="kanban">看板视图</el-radio-button>
            </el-radio-group>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 列表视图 -->
      <div v-if="viewMode === 'list'">
        <el-table 
          :data="taskList" 
          style="width: 100%" 
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="transferNo" label="调拨单号" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewTaskDetail(row)">
                {{ row.transferNo }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="getPriorityTagType(row.priority)" size="small">
                {{ getPriorityText(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="执行状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="fromWarehouse" label="调出仓库" width="120" />
          <el-table-column prop="toWarehouse" label="调入仓库" width="120" />
          <el-table-column prop="materialCount" label="物料数" width="80" align="center" />
          <el-table-column prop="progress" label="执行进度" width="120">
            <template #default="{ row }">
              <el-progress
                :percentage="row.progress"
                :stroke-width="8"
                :color="getProgressColor(row.progress)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="executor" label="执行人" width="100" />
          <el-table-column prop="startTime" label="开始时间" width="120" />
          <el-table-column prop="estimatedTime" label="预计完成" width="120" />
          <el-table-column label="操作" width="250" fixed="right">
            <template #default="{ row }">
              <el-button v-if="canStart(row)" link type="success" @click="startTask(row)">
                <el-icon><VideoPlay /></el-icon>
                开始
              </el-button>
              <el-button v-if="canPause(row)" link type="warning" @click="pauseTask(row)">
                <el-icon><VideoPause /></el-icon>
                暂停
              </el-button>
              <el-button v-if="canComplete(row)" link type="success" @click="completeTask(row)">
                <el-icon><CircleCheck /></el-icon>
                完成
              </el-button>
              <el-button link type="primary" @click="viewTaskDetail(row)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button link type="info" @click="trackTransfer(row)">
                <el-icon><Location /></el-icon>
                跟踪
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 看板视图 -->
      <div v-else>
        <div class="kanban-board">
          <div class="kanban-column" v-for="status in kanbanColumns" :key="status.key">
            <div class="column-header" :class="status.key">
              <span class="column-title">{{ status.title }}</span>
              <span class="column-count">{{ getTaskCountByStatus(status.key) }}</span>
            </div>
            <div class="column-content">
              <div 
                class="task-card" 
                v-for="task in getTasksByStatus(status.key)" 
                :key="task.id"
                @click="viewTaskDetail(task)"
              >
                <div class="card-header">
                  <span class="task-no">{{ task.transferNo }}</span>
                  <el-tag :type="getPriorityTagType(task.priority)" size="small">
                    {{ getPriorityText(task.priority) }}
                  </el-tag>
                </div>
                <div class="card-content">
                  <div class="transfer-route">
                    {{ task.fromWarehouse }} → {{ task.toWarehouse }}
                  </div>
                  <div class="task-info">
                    <span>物料数: {{ task.materialCount }}</span>
                    <span>执行人: {{ task.executor }}</span>
                  </div>
                  <div class="progress-bar">
                    <el-progress
                      :percentage="task.progress"
                      :stroke-width="6"
                      :show-text="false"
                      :color="getProgressColor(task.progress)"
                    />
                  </div>
                </div>
                <div class="card-footer">
                  <span class="time-info">{{ task.startTime || '未开始' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="pagination-container" v-if="viewMode === 'list'">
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

    <!-- 任务详情对话框 -->
    <el-dialog
      v-model="taskDetailDialogVisible"
      title="调拨执行详情"
      width="1400px"
      :close-on-click-modal="false"
    >
      <div v-if="currentTask" class="task-detail">
        <!-- 执行进度 -->
        <el-card title="执行进度" class="progress-card">
          <el-steps :active="getCurrentStepIndex(currentTask)" align-center>
            <el-step
              v-for="(step, index) in executionSteps"
              :key="index"
              :title="step.title"
              :description="step.description"
              :status="getStepStatus(currentTask, step.key)"
            />
          </el-steps>
        </el-card>

        <!-- 实时状态 -->
        <el-row :gutter="20">
          <el-col :span="16">
            <!-- 物料执行明细 -->
            <el-card title="物料执行明细">
              <el-table :data="currentTask.materials" style="width: 100%">
                <el-table-column prop="materialCode" label="物料编码" width="120" />
                <el-table-column prop="materialName" label="物料名称" min-width="200" />
                <el-table-column prop="transferQty" label="调拨数量" width="100" align="right" />
                <el-table-column prop="pickedQty" label="已拣货" width="100" align="right" />
                <el-table-column prop="shippedQty" label="已发货" width="100" align="right" />
                <el-table-column prop="receivedQty" label="已收货" width="100" align="right" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getMaterialStatusTagType(row.status)" size="small">
                      {{ getMaterialStatusText(row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="variance" label="差异" width="80" align="right">
                  <template #default="{ row }">
                    <span v-if="row.variance !== 0" :class="row.variance > 0 ? 'text-success' : 'text-danger'">
                      {{ row.variance > 0 ? '+' : '' }}{{ row.variance }}
                    </span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="8">
            <!-- 执行日志 -->
            <el-card title="执行日志">
              <el-timeline>
                <el-timeline-item
                  v-for="(log, index) in currentTask.executionLogs"
                  :key="index"
                  :timestamp="log.time"
                  :type="getLogType(log.type)"
                >
                  {{ log.message }}
                  <div v-if="log.operator" class="log-operator">
                    操作人: {{ log.operator }}
                  </div>
                </el-timeline-item>
              </el-timeline>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="taskDetailDialogVisible = false">关闭</el-button>
          <el-button v-if="canStart(currentTask)" type="success" @click="startTask(currentTask)">
            开始执行
          </el-button>
          <el-button v-if="canComplete(currentTask)" type="primary" @click="completeTask(currentTask)">
            完成任务
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  VideoPlay,
  VideoPause,
  Download,
  Clock,
  Loading,
  Van,
  CircleCheck,
  Warning,
  CircleClose,
  Search,
  RefreshRight,
  Refresh,
  View,
  Location
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 图表引用
const progressChartRef = ref<HTMLDivElement>()
const exceptionChartRef = ref<HTMLDivElement>()

// 响应式数据
const loading = ref(false)
const viewMode = ref('list')
const taskDetailDialogVisible = ref(false)

// 状态统计
const statusStats = reactive({
  pending: 15,
  processing: 8,
  in_transit: 12,
  completed: 45,
  exception: 3,
  cancelled: 2
})

// 查询表单
const searchForm = reactive({
  transferNo: '',
  status: '',
  priority: '',
  executor: ''
})

// 选中的任务
const selectedTasks = ref([])

// 当前任务
const currentTask = ref<any>(null)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 看板列
const kanbanColumns = [
  { key: 'pending', title: '待执行' },
  { key: 'processing', title: '执行中' },
  { key: 'in_transit', title: '在途中' },
  { key: 'completed', title: '已完成' }
]

// 执行步骤
const executionSteps = [
  { key: 'created', title: '任务创建', description: '调拨任务已创建' },
  { key: 'picking', title: '拣货', description: '物料拣货中' },
  { key: 'packing', title: '打包', description: '物料打包中' },
  { key: 'shipping', title: '发货', description: '物料已发货' },
  { key: 'transit', title: '在途', description: '物料运输中' },
  { key: 'receiving', title: '收货', description: '物料收货中' },
  { key: 'completed', title: '完成', description: '调拨已完成' }
]

// 任务列表
const taskList = ref([
  {
    id: '1',
    transferNo: 'TF20240118001',
    priority: 'urgent',
    status: 'processing',
    fromWarehouse: '主仓库',
    toWarehouse: '分拣仓',
    materialCount: 5,
    progress: 65,
    executor: '张三',
    startTime: '2024-01-18 10:30',
    estimatedTime: '2024-01-18 16:00',
    currentStep: 'shipping',
    materials: [
      {
        materialCode: 'MAT001',
        materialName: '标准螺丝 M8*20',
        transferQty: 50,
        pickedQty: 50,
        shippedQty: 50,
        receivedQty: 0,
        variance: 0,
        status: 'shipped'
      }
    ],
    executionLogs: [
      { time: '10:30', type: 'info', message: '任务开始执行', operator: '张三' },
      { time: '11:15', type: 'success', message: '拣货完成', operator: '张三' },
      { time: '11:45', type: 'info', message: '打包完成', operator: '张三' },
      { time: '12:30', type: 'success', message: '发货完成', operator: '张三' }
    ]
  },
  {
    id: '2',
    transferNo: 'TF20240118002',
    priority: 'high',
    status: 'pending',
    fromWarehouse: '主仓库',
    toWarehouse: '冷库',
    materialCount: 3,
    progress: 0,
    executor: '李四',
    startTime: '',
    estimatedTime: '2024-01-18 18:00',
    currentStep: 'created',
    materials: [],
    executionLogs: [
      { time: '09:00', type: 'info', message: '任务已创建', operator: '系统' }
    ]
  }
])

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initProgressChart()
    initExceptionChart()
  })
}

// 进度趋势图表
const initProgressChart = () => {
  if (!progressChartRef.value) return
  
  const chart = echarts.init(progressChartRef.value)
  const option = {
    title: { text: '', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['待执行', '执行中', '已完成'] },
    xAxis: {
      type: 'category',
      data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '待执行',
        type: 'line',
        data: [20, 18, 15, 12, 10, 8],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '执行中',
        type: 'line',
        data: [5, 8, 12, 10, 8, 6],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '已完成',
        type: 'line',
        data: [10, 15, 20, 28, 35, 42],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  chart.setOption(option)
}

// 异常分析图表
const initExceptionChart = () => {
  if (!exceptionChartRef.value) return
  
  const chart = echarts.init(exceptionChartRef.value)
  const option = {
    title: { text: '', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 35, name: '库存不足' },
          { value: 25, name: '运输延误' },
          { value: 20, name: '质量问题' },
          { value: 15, name: '系统故障' },
          { value: 5, name: '其他' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

// 获取优先级文本和标签
const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    urgent: '紧急',
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}

const getPriorityTagType = (priority: string) => {
  const map: Record<string, string> = {
    urgent: 'danger',
    high: 'warning',
    medium: 'primary',
    low: 'info'
  }
  return map[priority] || ''
}

// 获取状态文本和标签
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待执行',
    processing: '执行中',
    in_transit: '在途中',
    completed: '已完成',
    exception: '异常',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'info',
    processing: 'primary',
    in_transit: 'warning',
    completed: 'success',
    exception: 'danger',
    cancelled: 'info'
  }
  return map[status] || ''
}

// 获取物料状态文本和标签
const getMaterialStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    picked: '已拣货',
    packed: '已打包',
    shipped: '已发货',
    received: '已收货'
  }
  return map[status] || status
}

const getMaterialStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'info',
    picked: 'primary',
    packed: 'warning',
    shipped: 'success',
    received: 'success'
  }
  return map[status] || ''
}

// 获取进度颜色
const getProgressColor = (percentage: number) => {
  if (percentage < 30) return '#E6A23C'
  if (percentage < 70) return '#409EFF'
  return '#67C23A'
}

// 获取日志类型
const getLogType = (type: string) => {
  const map: Record<string, string> = {
    info: 'primary',
    success: 'success',
    warning: 'warning',
    error: 'danger'
  }
  return map[type] || 'primary'
}

// 看板相关方法
const getTaskCountByStatus = (status: string) => {
  return taskList.value.filter(task => task.status === status).length
}

const getTasksByStatus = (status: string) => {
  return taskList.value.filter(task => task.status === status)
}

// 执行步骤相关
const getCurrentStepIndex = (task: any) => {
  return executionSteps.findIndex(step => step.key === task.currentStep)
}

const getStepStatus = (task: any, stepKey: string) => {
  const currentIndex = getCurrentStepIndex(task)
  const stepIndex = executionSteps.findIndex(step => step.key === stepKey)
  
  if (stepIndex < currentIndex) return 'finish'
  if (stepIndex === currentIndex) return 'process'
  return 'wait'
}

// 权限判断
const canStart = (task: any) => task.status === 'pending'
const canPause = (task: any) => task.status === 'processing'
const canComplete = (task: any) => task.status === 'in_transit'

// 操作方法
const startTask = (task: any) => {
  ElMessageBox.confirm(`确定要开始执行调拨任务"${task.transferNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    task.status = 'processing'
    task.startTime = new Date().toLocaleString()
    ElMessage.success('任务开始执行')
  })
}

const pauseTask = (task: any) => {
  ElMessageBox.confirm(`确定要暂停调拨任务"${task.transferNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    task.status = 'pending'
    ElMessage.success('任务已暂停')
  })
}

const completeTask = (task: any) => {
  ElMessageBox.confirm(`确定要完成调拨任务"${task.transferNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    task.status = 'completed'
    task.progress = 100
    ElMessage.success('任务已完成')
  })
}

const viewTaskDetail = (task: any) => {
  currentTask.value = task
  taskDetailDialogVisible.value = true
}

const trackTransfer = (task: any) => {
  ElMessage.info(`跟踪调拨任务: ${task.transferNo}`)
}

const startBatchTransfer = () => {
  ElMessageBox.confirm(`确定要批量开始 ${selectedTasks.value.length} 个调拨任务吗？`, '批量操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    selectedTasks.value.forEach((task: any) => {
      task.status = 'processing'
      task.startTime = new Date().toLocaleString()
    })
    ElMessage.success(`已批量开始 ${selectedTasks.value.length} 个调拨任务`)
    selectedTasks.value = []
  })
}

const exportTasks = () => {
  ElMessage.success('正在导出调拨任务数据...')
}

const handleSelectionChange = (selection: any[]) => {
  selectedTasks.value = selection
}

const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    transferNo: '',
    status: '',
    priority: '',
    executor: ''
  })
  handleSearch()
}

const refreshData = () => {
  loadData()
}

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = taskList.value.length
    loading.value = false
  }, 500)
}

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

.transfer-execution {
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

  .execution-overview {
    margin-bottom: 20px;
    
    .status-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      
      .status-icon {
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
      }
      
      .status-content {
        .status-value {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
        }
        
        .status-label {
          font-size: 14px;
          color: #6b7280;
        }
      }

      &.pending .status-icon {
        background: #fef3c7;
        color: #d97706;
      }

      &.processing .status-icon {
        background: #dbeafe;
        color: #2563eb;
      }

      &.in_transit .status-icon {
        background: #fed7aa;
        color: #ea580c;
      }

      &.completed .status-icon {
        background: #dcfce7;
        color: #16a34a;
      }

      &.exception .status-icon {
        background: #fee2e2;
        color: #dc2626;
      }

      &.cancelled .status-icon {
        background: #f3f4f6;
        color: #6b7280;
      }
    }
  }

  .monitor-charts {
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

  .kanban-board {
    display: flex;
    gap: 20px;
    
    .kanban-column {
      flex: 1;
      min-height: 600px;
      
      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: #f8fafc;
        border-radius: 8px 8px 0 0;
        border: 1px solid #e5e7eb;
        
        &.pending {
          background: #fef3c7;
          border-color: #fbbf24;
        }
        
        &.processing {
          background: #dbeafe;
          border-color: #3b82f6;
        }
        
        &.in_transit {
          background: #fed7aa;
          border-color: #f97316;
        }
        
        &.completed {
          background: #dcfce7;
          border-color: #22c55e;
        }
        
        .column-title {
          font-weight: 600;
          color: #1f2937;
        }
        
        .column-count {
          background: #fff;
          color: #6b7280;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
        }
      }
      
      .column-content {
        border: 1px solid #e5e7eb;
        border-top: none;
        border-radius: 0 0 8px 8px;
        padding: 16px;
        min-height: 550px;
        
        .task-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          cursor: pointer;
          transition: all 0.2s;
          
          &:hover {
            border-color: #3b82f6;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          .card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
            
            .task-no {
              font-weight: 600;
              color: #1f2937;
              font-size: 14px;
            }
          }
          
          .card-content {
            .transfer-route {
              color: #6b7280;
              font-size: 14px;
              margin-bottom: 8px;
            }
            
            .task-info {
              display: flex;
              justify-content: space-between;
              color: #6b7280;
              font-size: 12px;
              margin-bottom: 12px;
            }
            
            .progress-bar {
              margin-bottom: 8px;
            }
          }
          
          .card-footer {
            .time-info {
              color: #6b7280;
              font-size: 12px;
            }
          }
        }
      }
    }
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .task-detail {
    .progress-card {
      margin-bottom: 20px;
    }

    .text-success {
      color: #16a34a;
    }

    .text-danger {
      color: #dc2626;
    }

    .log-operator {
      color: #6b7280;
      font-size: 12px;
      margin-top: 4px;
    }
  }
}
</style>