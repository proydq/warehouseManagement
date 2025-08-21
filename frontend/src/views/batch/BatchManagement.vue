<template>
  <div class="batch-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">批次管理</h1>
        <p class="page-description">物料批次信息管理和维护</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          创建批次
        </el-button>
        <el-button @click="exportBatches">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button @click="showRulesDialog = true">
          <el-icon><Setting /></el-icon>
          批次规则
        </el-button>
      </div>
    </div>

    <!-- 批次统计 -->
    <div class="batch-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon active">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ batchStats.total }}</div>
              <div class="stat-label">总批次数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ batchStats.nearExpiry }}</div>
              <div class="stat-label">临期批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon danger">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ batchStats.expired }}</div>
              <div class="stat-label">已过期</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ batchStats.turnoverRate }}%</div>
              <div class="stat-label">周转率</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 批次分析图表 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card title="批次状态分布">
          <div ref="statusChartRef" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="效期分析">
          <div ref="expiryChartRef" style="width: 100%; height: 300px;"></div>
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
        <el-form-item label="批次状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="有效" value="active" />
            <el-option label="临期" value="near_expiry" />
            <el-option label="过期" value="expired" />
            <el-option label="冻结" value="frozen" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse" placeholder="请选择仓库" clearable>
            <el-option label="主仓库" value="main" />
            <el-option label="分拣仓" value="sorting" />
            <el-option label="冷库" value="cold" />
          </el-select>
        </el-form-item>
        <el-form-item label="生产日期">
          <el-date-picker
            v-model="searchForm.productionDate"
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

    <!-- 批次列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>批次列表</span>
          <div>
            <el-button text @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="batchList" style="width: 100%" v-loading="loading">
        <el-table-column prop="batchNo" label="批次号" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewBatchDetail(row)">
              {{ row.batchNo }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="quantity" label="数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.quantity.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="availableQty" label="可用数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.availableQty.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="expiryDate" label="过期日期" width="120">
          <template #default="{ row }">
            <span :class="getExpiryClass(row.expiryDate)">
              {{ row.expiryDate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="remainingDays" label="剩余天数" width="100" align="center">
          <template #default="{ row }">
            <span :class="getRemainingDaysClass(row.remainingDays)">
              {{ row.remainingDays }}天
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="100" />
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewBatchDetail(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button link type="warning" @click="editBatch(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button v-if="canFreeze(row)" link type="info" @click="freezeBatch(row)">
              <el-icon><Lock /></el-icon>
              冻结
            </el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button link>
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="history">流转记录</el-dropdown-item>
                  <el-dropdown-item command="split">批次分割</el-dropdown-item>
                  <el-dropdown-item command="merge">批次合并</el-dropdown-item>
                  <el-dropdown-item command="print" divided>打印标签</el-dropdown-item>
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

    <!-- 创建批次对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      title="创建批次"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="batchForm" ref="batchFormRef" :rules="batchRules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="批次号" prop="batchNo">
              <el-input v-model="batchForm.batchNo" placeholder="自动生成或手动输入" />
              <el-button @click="generateBatchNo" style="margin-top: 8px;" size="small">自动生成</el-button>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料" prop="materialId">
              <el-select v-model="batchForm.materialId" placeholder="请选择物料" style="width: 100%" filterable>
                <el-option
                  v-for="material in materialList"
                  :key="material.id"
                  :label="`${material.code} - ${material.name}`"
                  :value="material.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="数量" prop="quantity">
              <el-input-number v-model="batchForm.quantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-select v-model="batchForm.supplier" placeholder="请选择供应商" style="width: 100%">
                <el-option label="供应商A" value="supplierA" />
                <el-option label="供应商B" value="supplierB" />
                <el-option label="供应商C" value="supplierC" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生产日期" prop="productionDate">
              <el-date-picker
                v-model="batchForm.productionDate"
                type="date"
                placeholder="选择生产日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过期日期" prop="expiryDate">
              <el-date-picker
                v-model="batchForm.expiryDate"
                type="date"
                placeholder="选择过期日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库" prop="warehouse">
              <el-select v-model="batchForm.warehouse" placeholder="请选择仓库" style="width: 100%">
                <el-option label="主仓库" value="main" />
                <el-option label="分拣仓" value="sorting" />
                <el-option label="冷库" value="cold" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存储条件" prop="storageCondition">
              <el-select v-model="batchForm.storageCondition" placeholder="请选择存储条件" style="width: 100%">
                <el-option label="常温" value="normal" />
                <el-option label="低温" value="low_temp" />
                <el-option label="冷冻" value="frozen" />
                <el-option label="阴凉干燥" value="cool_dry" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="质量等级" prop="qualityGrade">
          <el-radio-group v-model="batchForm.qualityGrade">
            <el-radio label="A">A级 - 优质</el-radio>
            <el-radio label="B">B级 - 良好</el-radio>
            <el-radio label="C">C级 - 合格</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="batchForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleCreateBatch" :loading="createLoading">
            创建批次
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批次规则对话框 -->
    <el-dialog
      v-model="showRulesDialog"
      title="批次规则配置"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeTab">
        <el-tab-pane label="编号规则" name="numbering">
          <div class="rules-section">
            <el-form :model="numberingRules" label-width="120px">
              <el-form-item label="编号格式">
                <el-input v-model="numberingRules.format" placeholder="例如: {YYYY}{MM}{DD}-{###}" />
                <div class="format-help">
                  <p>格式说明：</p>
                  <ul>
                    <li>{YYYY} - 年份（4位）</li>
                    <li>{MM} - 月份（2位）</li>
                    <li>{DD} - 日期（2位）</li>
                    <li>{###} - 序号（3位）</li>
                  </ul>
                </div>
              </el-form-item>
              <el-form-item label="起始序号">
                <el-input-number v-model="numberingRules.startNumber" :min="1" />
              </el-form-item>
              <el-form-item label="自动生成">
                <el-switch v-model="numberingRules.autoGenerate" />
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="效期规则" name="expiry">
          <div class="rules-section">
            <el-form :model="expiryRules" label-width="120px">
              <el-form-item label="临期预警">
                <el-input-number v-model="expiryRules.warningDays" :min="1" />
                <span style="margin-left: 8px;">天</span>
              </el-form-item>
              <el-form-item label="禁用期">
                <el-input-number v-model="expiryRules.disableDays" :min="1" />
                <span style="margin-left: 8px;">天（过期前自动禁用）</span>
              </el-form-item>
              <el-form-item label="FIFO规则">
                <el-switch v-model="expiryRules.fifoEnabled" />
                <span style="margin-left: 8px;">先进先出</span>
              </el-form-item>
              <el-form-item label="FEFO规则">
                <el-switch v-model="expiryRules.fefoEnabled" />
                <span style="margin-left: 8px;">先到期先出</span>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="质量规则" name="quality">
          <div class="rules-section">
            <el-form :model="qualityRules" label-width="120px">
              <el-form-item label="质检要求">
                <el-checkbox-group v-model="qualityRules.requirements">
                  <el-checkbox label="appearance">外观检查</el-checkbox>
                  <el-checkbox label="weight">重量检测</el-checkbox>
                  <el-checkbox label="dimension">尺寸测量</el-checkbox>
                  <el-checkbox label="chemical">化学成分</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="抽检比例">
                <el-input-number v-model="qualityRules.samplingRate" :min="0" :max="100" />
                <span style="margin-left: 8px;">%</span>
              </el-form-item>
              <el-form-item label="合格标准">
                <el-input v-model="qualityRules.qualityStandard" placeholder="请输入质量标准" />
              </el-form-item>
            </el-form>
          </div>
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
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  Plus,
  Download,
  Setting,
  Collection,
  Clock,
  CircleClose,
  TrendCharts,
  Search,
  RefreshRight,
  Refresh,
  View,
  Edit,
  Lock,
  ArrowDown
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 图表引用
const statusChartRef = ref<HTMLDivElement>()
const expiryChartRef = ref<HTMLDivElement>()

// 表单引用
const batchFormRef = ref<FormInstance>()

// 响应式数据
const loading = ref(false)
const createLoading = ref(false)
const showCreateDialog = ref(false)
const showRulesDialog = ref(false)
const activeTab = ref('numbering')

// 批次统计
const batchStats = reactive({
  total: 1856,
  nearExpiry: 23,
  expired: 8,
  turnoverRate: 87.3
})

// 查询表单
const searchForm = reactive({
  batchNo: '',
  materialCode: '',
  status: '',
  warehouse: '',
  productionDate: null as any
})

// 创建批次表单
const batchForm = reactive({
  batchNo: '',
  materialId: '',
  quantity: 1,
  supplier: '',
  productionDate: null as any,
  expiryDate: null as any,
  warehouse: '',
  storageCondition: '',
  qualityGrade: 'A',
  remarks: ''
})

// 表单验证规则
const batchRules = {
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  materialId: [{ required: true, message: '请选择物料', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }],
  supplier: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  productionDate: [{ required: true, message: '请选择生产日期', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择过期日期', trigger: 'change' }],
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }]
}

// 批次规则
const numberingRules = reactive({
  format: '{YYYY}{MM}{DD}-{###}',
  startNumber: 1,
  autoGenerate: true
})

const expiryRules = reactive({
  warningDays: 30,
  disableDays: 7,
  fifoEnabled: true,
  fefoEnabled: true
})

const qualityRules = reactive({
  requirements: ['appearance', 'weight'],
  samplingRate: 10,
  qualityStandard: 'GB/T标准'
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 物料列表
const materialList = ref([
  { id: '1', code: 'MAT001', name: '标准螺丝 M8*20' },
  { id: '2', code: 'MAT002', name: '不锈钢板 2*1000*2000' },
  { id: '3', code: 'MAT003', name: '橡胶密封圈' }
])

// 批次列表
const batchList = ref([
  {
    id: '1',
    batchNo: 'B20240118001',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    specification: 'M8*20',
    unit: '个',
    quantity: 10000,
    availableQty: 8500,
    productionDate: '2024-01-15',
    expiryDate: '2025-01-15',
    remainingDays: 362,
    status: 'active',
    warehouse: '主仓库',
    supplier: '供应商A'
  },
  {
    id: '2',
    batchNo: 'B20240118002',
    materialCode: 'MAT002',
    materialName: '不锈钢板 2*1000*2000',
    specification: '2*1000*2000',
    unit: '张',
    quantity: 200,
    availableQty: 150,
    productionDate: '2024-01-10',
    expiryDate: '2024-02-15',
    remainingDays: 28,
    status: 'near_expiry',
    warehouse: '主仓库',
    supplier: '供应商B'
  }
])

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initStatusChart()
    initExpiryChart()
  })
}

// 状态分布图表
const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  const chart = echarts.init(statusChartRef.value)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1825, name: '有效批次' },
          { value: 23, name: '临期批次' },
          { value: 8, name: '过期批次' }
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

// 效期分析图表
const initExpiryChart = () => {
  if (!expiryChartRef.value) return
  
  const chart = echarts.init(expiryChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['即将过期', '已过期'] },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '即将过期',
        type: 'bar',
        data: [12, 8, 15, 23, 18, 20],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '已过期',
        type: 'bar',
        data: [3, 5, 2, 8, 4, 6],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
  chart.setOption(option)
}

// 获取过期日期样式
const getExpiryClass = (expiryDate: string) => {
  const today = new Date()
  const expiry = new Date(expiryDate)
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return 'expired'
  if (diffDays <= 30) return 'near-expiry'
  return ''
}

// 获取剩余天数样式
const getRemainingDaysClass = (days: number) => {
  if (days < 0) return 'expired'
  if (days <= 30) return 'near-expiry'
  return ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '有效',
    near_expiry: '临期',
    expired: '过期',
    frozen: '冻结'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    active: 'success',
    near_expiry: 'warning',
    expired: 'danger',
    frozen: 'info'
  }
  return typeMap[status] || ''
}

// 判断是否可冻结
const canFreeze = (batch: any) => {
  return batch.status === 'active'
}

// 生成批次号
const generateBatchNo = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const serial = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  
  batchForm.batchNo = `${year}${month}${day}-${serial}`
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
    status: '',
    warehouse: '',
    productionDate: null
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
    pagination.total = batchList.value.length
    loading.value = false
  }, 500)
}

// 查看批次详情
const viewBatchDetail = (batch: any) => {
  ElMessage.info(`查看批次详情: ${batch.batchNo}`)
}

// 编辑批次
const editBatch = (batch: any) => {
  ElMessage.info(`编辑批次: ${batch.batchNo}`)
}

// 冻结批次
const freezeBatch = (batch: any) => {
  ElMessageBox.confirm(`确定要冻结批次"${batch.batchNo}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    batch.status = 'frozen'
    ElMessage.success('批次已冻结')
  })
}

// 更多操作
const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'history':
      ElMessage.info(`查看流转记录: ${row.batchNo}`)
      break
    case 'split':
      ElMessage.info(`批次分割: ${row.batchNo}`)
      break
    case 'merge':
      ElMessage.info(`批次合并: ${row.batchNo}`)
      break
    case 'print':
      ElMessage.info(`打印标签: ${row.batchNo}`)
      break
  }
}

// 导出批次
const exportBatches = () => {
  ElMessage.success('正在导出批次数据...')
}

// 创建批次
const handleCreateBatch = () => {
  batchFormRef.value?.validate((valid) => {
    if (valid) {
      createLoading.value = true
      setTimeout(() => {
        createLoading.value = false
        showCreateDialog.value = false
        ElMessage.success('批次创建成功')
        loadData()
        
        // 重置表单
        Object.assign(batchForm, {
          batchNo: '',
          materialId: '',
          quantity: 1,
          supplier: '',
          productionDate: null,
          expiryDate: null,
          warehouse: '',
          storageCondition: '',
          qualityGrade: 'A',
          remarks: ''
        })
      }, 2000)
    }
  })
}

// 保存规则
const saveRules = () => {
  ElMessage.success('批次规则保存成功')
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

.batch-management {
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

  .batch-stats {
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

        &.active {
          background: #dbeafe;
          color: #2563eb;
        }

        &.warning {
          background: #fef3c7;
          color: #d97706;
        }

        &.danger {
          background: #fee2e2;
          color: #dc2626;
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

  .near-expiry {
    color: #d97706;
    font-weight: 600;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .format-help {
    margin-top: 8px;
    padding: 12px;
    background: #f8fafc;
    border-radius: 4px;
    
    p {
      margin: 0 0 8px 0;
      font-weight: 500;
      color: #374151;
    }
    
    ul {
      margin: 0;
      padding-left: 20px;
      color: #6b7280;
      
      li {
        margin-bottom: 4px;
        font-size: 14px;
      }
    }
  }

  .rules-section {
    padding: 20px 0;
  }
}
</style>