<template>
  <div class="expiry-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">效期管理</h1>
        <p class="page-description">物料效期监控、预警和处理管理</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showRulesDialog = true">
          <el-icon><Setting /></el-icon>
          效期规则
        </el-button>
        <el-button @click="generateExpiryReport">
          <el-icon><DataAnalysis /></el-icon>
          效期报表
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 效期统计 -->
    <div class="expiry-stats">
      <el-row :gutter="20">
        <el-col :span="4">
          <div class="stat-card normal">
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ expiryStats.normal }}</div>
              <div class="stat-label">正常库存</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card warning">
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ expiryStats.nearExpiry }}</div>
              <div class="stat-label">临期预警</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card danger">
            <div class="stat-icon">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ expiryStats.expired }}</div>
              <div class="stat-label">已过期</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card info">
            <div class="stat-icon">
              <el-icon><Lock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ expiryStats.frozen }}</div>
              <div class="stat-label">已冻结</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card primary">
            <div class="stat-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ expiryStats.turnoverRate }}%</div>
              <div class="stat-label">周转率</div>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card success">
            <div class="stat-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">¥{{ (expiryStats.savedAmount / 10000).toFixed(1) }}万</div>
              <div class="stat-label">避免损失</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 效期分析图表 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card title="效期预警趋势">
          <div ref="warningTrendChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="FIFO/FEFO执行情况">
          <div ref="fifoFefoChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 效期预警面板 -->
    <el-row :gutter="20" class="alert-panels">
      <el-col :span="8">
        <el-card class="alert-card urgent">
          <template #header>
            <div class="alert-header">
              <el-icon class="alert-icon"><Warning /></el-icon>
              <span>紧急处理 ({{ urgentAlerts.length }})</span>
            </div>
          </template>
          <div class="alert-list">
            <div v-for="alert in urgentAlerts.slice(0, 5)" :key="alert.id" class="alert-item urgent">
              <div class="alert-info">
                <div class="batch-no">{{ alert.batchNo }}</div>
                <div class="material-name">{{ alert.materialName }}</div>
                <div class="expiry-info">
                  剩余 <span class="days">{{ alert.remainingDays }}</span> 天
                </div>
              </div>
              <el-button size="small" type="danger" @click="handleUrgentAlert(alert)">
                处理
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="alert-card warning">
          <template #header>
            <div class="alert-header">
              <el-icon class="alert-icon"><Clock /></el-icon>
              <span>临期预警 ({{ warningAlerts.length }})</span>
            </div>
          </template>
          <div class="alert-list">
            <div v-for="alert in warningAlerts.slice(0, 5)" :key="alert.id" class="alert-item warning">
              <div class="alert-info">
                <div class="batch-no">{{ alert.batchNo }}</div>
                <div class="material-name">{{ alert.materialName }}</div>
                <div class="expiry-info">
                  剩余 <span class="days">{{ alert.remainingDays }}</span> 天
                </div>
              </div>
              <el-button size="small" type="warning" @click="handleWarningAlert(alert)">
                处理
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="alert-card info">
          <template #header>
            <div class="alert-header">
              <el-icon class="alert-icon"><InfoFilled /></el-icon>
              <span>处理建议 ({{ suggestions.length }})</span>
            </div>
          </template>
          <div class="suggestion-list">
            <div v-for="suggestion in suggestions.slice(0, 5)" :key="suggestion.id" class="suggestion-item">
              <div class="suggestion-type">
                <el-tag :type="getSuggestionTagType(suggestion.type)" size="small">
                  {{ getSuggestionTypeText(suggestion.type) }}
                </el-tag>
              </div>
              <div class="suggestion-content">{{ suggestion.content }}</div>
              <div class="suggestion-actions">
                <el-button size="small" @click="applySuggestion(suggestion)">采纳</el-button>
                <el-button size="small" type="info" @click="ignoreSuggestion(suggestion)">忽略</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查询筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="批次号">
          <el-input v-model="searchForm.batchNo" placeholder="请输入批次号" clearable />
        </el-form-item>
        <el-form-item label="物料编码">
          <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable />
        </el-form-item>
        <el-form-item label="效期状态">
          <el-select v-model="searchForm.expiryStatus" placeholder="请选择状态" clearable>
            <el-option label="正常" value="normal" />
            <el-option label="临期" value="near_expiry" />
            <el-option label="已过期" value="expired" />
            <el-option label="已冻结" value="frozen" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse" placeholder="请选择仓库" clearable>
            <el-option label="主仓库" value="main" />
            <el-option label="分拣仓" value="sorting" />
            <el-option label="冷库" value="cold" />
          </el-select>
        </el-form-item>
        <el-form-item label="剩余天数">
          <el-input-number v-model="searchForm.remainingDays" :min="0" placeholder="天" style="width: 120px;" />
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

    <!-- 效期数据列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>效期数据列表</span>
          <div>
            <el-dropdown @command="handleBatchAction">
              <el-button>
                批量操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="freeze">批量冻结</el-dropdown-item>
                  <el-dropdown-item command="alert">批量预警</el-dropdown-item>
                  <el-dropdown-item command="export">批量导出</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="expiryList" style="width: 100%" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="batchNo" label="批次号" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewBatchDetail(row)">
              {{ row.batchNo }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" />
        <el-table-column prop="quantity" label="数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.quantity.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="expiryDate" label="过期日期" width="120" />
        <el-table-column prop="remainingDays" label="剩余天数" width="120" align="center">
          <template #default="{ row }">
            <span :class="getRemainingDaysClass(row.remainingDays)">
              {{ row.remainingDays }}天
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="expiryStatus" label="效期状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getExpiryStatusTagType(row.expiryStatus)">
              {{ getExpiryStatusText(row.expiryStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="100" />
        <el-table-column prop="location" label="库位" width="100" />
        <el-table-column prop="fifoLevel" label="FIFO优先级" width="120" align="center">
          <template #default="{ row }">
            <el-rate
              v-model="row.fifoLevel"
              :max="3"
              disabled
              show-score
              text-color="#99A9BF"
              score-template="{value}"
            />
          </template>
        </el-table-column>
        <el-table-column prop="value" label="价值" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.value.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button v-if="canProcess(row)" link type="primary" @click="processExpiry(row)">
              <el-icon><Tools /></el-icon>
              处理
            </el-button>
            <el-button v-if="canFreeze(row)" link type="warning" @click="freezeBatch(row)">
              <el-icon><Lock /></el-icon>
              冻结
            </el-button>
            <el-button link type="success" @click="prioritizeOut(row)">
              <el-icon><Top /></el-icon>
              优先出库
            </el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button link>
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="history">效期记录</el-dropdown-item>
                  <el-dropdown-item command="alert">设置预警</el-dropdown-item>
                  <el-dropdown-item command="transfer">紧急调拨</el-dropdown-item>
                  <el-dropdown-item command="disposal" divided>损失处理</el-dropdown-item>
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

    <!-- 效期规则对话框 -->
    <el-dialog
      v-model="showRulesDialog"
      title="效期管理规则"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeRuleTab">
        <el-tab-pane label="预警规则" name="warning">
          <el-form :model="warningRules" label-width="120px">
            <el-form-item label="临期预警">
              <el-input-number v-model="warningRules.nearExpiryDays" :min="1" />
              <span style="margin-left: 8px;">天（过期前预警）</span>
            </el-form-item>
            <el-form-item label="紧急预警">
              <el-input-number v-model="warningRules.urgentDays" :min="1" />
              <span style="margin-left: 8px;">天（过期前紧急处理）</span>
            </el-form-item>
            <el-form-item label="自动冻结">
              <el-input-number v-model="warningRules.autoFreezeDays" :min="0" />
              <span style="margin-left: 8px;">天（过期前自动冻结）</span>
            </el-form-item>
            <el-form-item label="通知方式">
              <el-checkbox-group v-model="warningRules.notificationMethods">
                <el-checkbox label="system">系统通知</el-checkbox>
                <el-checkbox label="email">邮件通知</el-checkbox>
                <el-checkbox label="sms">短信通知</el-checkbox>
                <el-checkbox label="wechat">微信通知</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="出库策略" name="strategy">
          <el-form :model="outboundStrategy" label-width="120px">
            <el-form-item label="FIFO规则">
              <el-switch v-model="outboundStrategy.fifoEnabled" />
              <span style="margin-left: 8px;">先进先出</span>
            </el-form-item>
            <el-form-item label="FEFO规则">
              <el-switch v-model="outboundStrategy.fefoEnabled" />
              <span style="margin-left: 8px;">先到期先出</span>
            </el-form-item>
            <el-form-item label="优先级权重">
              <el-row :gutter="20">
                <el-col :span="8">
                  <div>时间权重</div>
                  <el-slider v-model="outboundStrategy.timeWeight" :max="100" />
                </el-col>
                <el-col :span="8">
                  <div>效期权重</div>
                  <el-slider v-model="outboundStrategy.expiryWeight" :max="100" />
                </el-col>
                <el-col :span="8">
                  <div>库位权重</div>
                  <el-slider v-model="outboundStrategy.locationWeight" :max="100" />
                </el-col>
              </el-row>
            </el-form-item>
            <el-form-item label="强制策略">
              <el-switch v-model="outboundStrategy.enforceStrategy" />
              <span style="margin-left: 8px;">强制按策略出库</span>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="处理方案" name="disposal">
          <el-form :model="disposalPlans" label-width="120px">
            <el-form-item label="临期处理">
              <el-radio-group v-model="disposalPlans.nearExpiryAction">
                <el-radio label="discount">打折销售</el-radio>
                <el-radio label="transfer">紧急调拨</el-radio>
                <el-radio label="return">退回供应商</el-radio>
                <el-radio label="donation">公益捐赠</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="过期处理">
              <el-radio-group v-model="disposalPlans.expiredAction">
                <el-radio label="return">退回供应商</el-radio>
                <el-radio label="destroy">安全销毁</el-radio>
                <el-radio label="recycle">回收利用</el-radio>
                <el-radio label="write_off">直接报废</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="自动执行">
              <el-switch v-model="disposalPlans.autoExecute" />
              <span style="margin-left: 8px;">满足条件自动执行</span>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showRulesDialog = false">取消</el-button>
          <el-button type="primary" @click="saveRules">保存规则</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Setting,
  DataAnalysis,
  Download,
  CircleCheck,
  Warning,
  CircleClose,
  Lock,
  TrendCharts,
  Money,
  Clock,
  InfoFilled,
  Search,
  RefreshRight,
  Refresh,
  ArrowDown,
  Tools,
  Top
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 图表引用
const warningTrendChartRef = ref<HTMLDivElement>()
const fifoFefoChartRef = ref<HTMLDivElement>()

// 响应式数据
const loading = ref(false)
const showRulesDialog = ref(false)
const activeRuleTab = ref('warning')
const selectedItems = ref([])

// 效期统计
const expiryStats = reactive({
  normal: 1650,
  nearExpiry: 156,
  expired: 23,
  frozen: 45,
  turnoverRate: 87.3,
  savedAmount: 2560000
})

// 查询表单
const searchForm = reactive({
  batchNo: '',
  materialCode: '',
  expiryStatus: '',
  warehouse: '',
  remainingDays: null as any
})

// 效期规则
const warningRules = reactive({
  nearExpiryDays: 30,
  urgentDays: 7,
  autoFreezeDays: 3,
  notificationMethods: ['system', 'email']
})

const outboundStrategy = reactive({
  fifoEnabled: true,
  fefoEnabled: true,
  timeWeight: 30,
  expiryWeight: 50,
  locationWeight: 20,
  enforceStrategy: true
})

const disposalPlans = reactive({
  nearExpiryAction: 'discount',
  expiredAction: 'destroy',
  autoExecute: false
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 紧急预警
const urgentAlerts = ref([
  {
    id: '1',
    batchNo: 'B20240115001',
    materialName: '医用口罩',
    remainingDays: 2,
    quantity: 5000,
    value: 15000
  },
  {
    id: '2',
    batchNo: 'B20240110002',
    materialName: '消毒液',
    remainingDays: 1,
    quantity: 200,
    value: 3200
  }
])

// 临期预警
const warningAlerts = ref([
  {
    id: '3',
    batchNo: 'B20240101003',
    materialName: '橡胶手套',
    remainingDays: 15,
    quantity: 10000,
    value: 25000
  },
  {
    id: '4',
    batchNo: 'B20231228004',
    materialName: '纱布',
    remainingDays: 20,
    quantity: 3000,
    value: 9000
  }
])

// 处理建议
const suggestions = ref([
  {
    id: '1',
    type: 'discount',
    content: '建议对批次B20240101003进行打折促销，可避免15%的损失',
    batchNo: 'B20240101003'
  },
  {
    id: '2',
    type: 'transfer',
    content: '批次B20240110002建议紧急调拨至需求量大的分仓',
    batchNo: 'B20240110002'
  }
])

// 效期数据列表
const expiryList = ref([
  {
    id: '1',
    batchNo: 'B20240115001',
    materialCode: 'MAT001',
    materialName: '医用口罩',
    quantity: 5000,
    productionDate: '2024-01-15',
    expiryDate: '2024-01-20',
    remainingDays: 2,
    expiryStatus: 'expired',
    warehouse: '主仓库',
    location: 'A-01-01',
    fifoLevel: 3,
    value: 15000
  },
  {
    id: '2',
    batchNo: 'B20240101003',
    materialCode: 'MAT003',
    materialName: '橡胶手套',
    quantity: 10000,
    productionDate: '2024-01-01',
    expiryDate: '2024-02-15',
    remainingDays: 15,
    expiryStatus: 'near_expiry',
    warehouse: '主仓库',
    location: 'A-02-01',
    fifoLevel: 2,
    value: 25000
  }
])

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initWarningTrendChart()
    initFifoFefoChart()
  })
}

// 预警趋势图表
const initWarningTrendChart = () => {
  if (!warningTrendChartRef.value) return
  
  const chart = echarts.init(warningTrendChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['临期预警', '过期数量', '处理完成'] },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '临期预警',
        type: 'line',
        data: [65, 45, 78, 56, 89, 67],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '过期数量',
        type: 'line',
        data: [12, 8, 15, 23, 18, 20],
        itemStyle: { color: '#F56C6C' }
      },
      {
        name: '处理完成',
        type: 'line',
        data: [58, 52, 73, 48, 85, 62],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  chart.setOption(option)
}

// FIFO/FEFO图表
const initFifoFefoChart = () => {
  if (!fifoFefoChartRef.value) return
  
  const chart = echarts.init(fifoFefoChartRef.value)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        data: [
          { value: 78, name: 'FIFO执行', itemStyle: { color: '#67C23A' } },
          { value: 15, name: 'FEFO执行', itemStyle: { color: '#409EFF' } },
          { value: 5, name: '手动出库', itemStyle: { color: '#E6A23C' } },
          { value: 2, name: '异常出库', itemStyle: { color: '#F56C6C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
}

// 获取剩余天数样式
const getRemainingDaysClass = (days: number) => {
  if (days < 0) return 'expired'
  if (days <= 7) return 'urgent'
  if (days <= 30) return 'warning'
  return 'normal'
}

// 获取效期状态文本
const getExpiryStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    normal: '正常',
    near_expiry: '临期',
    expired: '已过期',
    frozen: '已冻结'
  }
  return statusMap[status] || status
}

// 获取效期状态标签类型
const getExpiryStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    normal: 'success',
    near_expiry: 'warning',
    expired: 'danger',
    frozen: 'info'
  }
  return typeMap[status] || ''
}

// 获取建议类型文本
const getSuggestionTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '打折促销',
    transfer: '紧急调拨',
    return: '退回供应商',
    disposal: '处理建议'
  }
  return typeMap[type] || type
}

// 获取建议标签类型
const getSuggestionTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: 'warning',
    transfer: 'primary',
    return: 'info',
    disposal: 'danger'
  }
  return typeMap[type] || ''
}

// 权限判断
const canProcess = (item: any) => {
  return ['near_expiry', 'expired'].includes(item.expiryStatus)
}

const canFreeze = (item: any) => {
  return item.expiryStatus !== 'frozen'
}

// 处理紧急预警
const handleUrgentAlert = (alert: any) => {
  ElMessage.success(`正在处理紧急预警: ${alert.batchNo}`)
}

// 处理临期预警
const handleWarningAlert = (alert: any) => {
  ElMessage.success(`正在处理临期预警: ${alert.batchNo}`)
}

// 采纳建议
const applySuggestion = (suggestion: any) => {
  ElMessage.success(`已采纳建议: ${suggestion.content}`)
}

// 忽略建议
const ignoreSuggestion = (suggestion: any) => {
  ElMessage.info(`已忽略建议: ${suggestion.content}`)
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
    expiryStatus: '',
    warehouse: '',
    remainingDays: null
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
    pagination.total = expiryList.value.length
    loading.value = false
  }, 500)
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedItems.value = selection
}

// 查看批次详情
const viewBatchDetail = (item: any) => {
  ElMessage.info(`查看批次详情: ${item.batchNo}`)
}

// 处理效期
const processExpiry = (item: any) => {
  ElMessage.success(`正在处理效期问题: ${item.batchNo}`)
}

// 冻结批次
const freezeBatch = (item: any) => {
  ElMessageBox.confirm(`确定要冻结批次"${item.batchNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    item.expiryStatus = 'frozen'
    ElMessage.success('批次已冻结')
  })
}

// 优先出库
const prioritizeOut = (item: any) => {
  ElMessage.success(`已设置优先出库: ${item.batchNo}`)
}

// 批量操作
const handleBatchAction = (command: string) => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请先选择要操作的批次')
    return
  }

  switch (command) {
    case 'freeze':
      ElMessage.success(`已批量冻结 ${selectedItems.value.length} 个批次`)
      break
    case 'alert':
      ElMessage.success(`已批量设置预警 ${selectedItems.value.length} 个批次`)
      break
    case 'export':
      ElMessage.success(`正在导出 ${selectedItems.value.length} 个批次数据`)
      break
  }
}

// 更多操作
const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'history':
      ElMessage.info(`查看效期记录: ${row.batchNo}`)
      break
    case 'alert':
      ElMessage.info(`设置预警: ${row.batchNo}`)
      break
    case 'transfer':
      ElMessage.info(`紧急调拨: ${row.batchNo}`)
      break
    case 'disposal':
      ElMessage.info(`损失处理: ${row.batchNo}`)
      break
  }
}

// 生成效期报表
const generateExpiryReport = () => {
  ElMessage.success('正在生成效期报表...')
}

// 导出数据
const exportData = () => {
  ElMessage.success('正在导出效期数据...')
}

// 保存规则
const saveRules = () => {
  ElMessage.success('效期规则保存成功')
  showRulesDialog.value = false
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

.expiry-management {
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

  .expiry-stats {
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

        &.normal {
          background: #dcfce7;
          color: #16a34a;
        }

        &.warning {
          background: #fef3c7;
          color: #d97706;
        }

        &.danger {
          background: #fee2e2;
          color: #dc2626;
        }

        &.info {
          background: #f3f4f6;
          color: #6b7280;
        }

        &.primary {
          background: #dbeafe;
          color: #2563eb;
        }

        &.success {
          background: #dcfce7;
          color: #16a34a;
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

  .alert-panels {
    margin-bottom: 20px;
    
    .alert-card {
      height: 400px;
      
      .alert-header {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .alert-icon {
          font-size: 18px;
        }
      }
      
      &.urgent .alert-header {
        color: #dc2626;
      }
      
      &.warning .alert-header {
        color: #d97706;
      }
      
      &.info .alert-header {
        color: #2563eb;
      }
      
      .alert-list,
      .suggestion-list {
        max-height: 320px;
        overflow-y: auto;
      }
      
      .alert-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px;
        margin-bottom: 8px;
        border-radius: 8px;
        
        &.urgent {
          background: #fef2f2;
          border: 1px solid #fecaca;
        }
        
        &.warning {
          background: #fffbeb;
          border: 1px solid #fed7aa;
        }
        
        .alert-info {
          flex: 1;
          
          .batch-no {
            font-weight: 600;
            color: #1f2937;
            font-size: 14px;
          }
          
          .material-name {
            color: #6b7280;
            font-size: 12px;
            margin: 4px 0;
          }
          
          .expiry-info {
            font-size: 12px;
            
            .days {
              font-weight: 600;
              color: #dc2626;
            }
          }
        }
      }
      
      .suggestion-item {
        padding: 12px;
        margin-bottom: 8px;
        background: #f8fafc;
        border-radius: 8px;
        
        .suggestion-type {
          margin-bottom: 8px;
        }
        
        .suggestion-content {
          color: #374151;
          font-size: 14px;
          line-height: 1.5;
          margin-bottom: 12px;
        }
        
        .suggestion-actions {
          display: flex;
          gap: 8px;
        }
      }
    }
  }

  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .expired {
    color: #dc2626;
    font-weight: 600;
  }

  .urgent {
    color: #dc2626;
    font-weight: 600;
  }

  .warning {
    color: #d97706;
    font-weight: 600;
  }

  .normal {
    color: #16a34a;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}
</style>