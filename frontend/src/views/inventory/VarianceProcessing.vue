<template>
  <div class="variance-processing-container">
    <!-- 差异处理总览 -->
    <el-card class="overview-card">
      <div class="overview-header">
        <h4>差异处理中心</h4>
        <div class="header-actions">
          <el-button type="primary" @click="adjustmentDialogVisible = true" :icon="Plus">
            新建调整申请
          </el-button>
          <el-button type="success" @click="handleBatchProcess" :icon="Operation">
            批量处理
          </el-button>
        </div>
      </div>

      <!-- 差异统计 -->
      <div class="variance-statistics">
        <el-row :gutter="20">
          <el-col :span="6" v-for="stat in varianceStatistics" :key="stat.type">
            <div class="stat-item" :class="`stat-${stat.type}`">
              <div class="stat-icon">
                <el-icon :size="24">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-amount" v-if="stat.amount">
                  ¥{{ stat.amount.toLocaleString() }}
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true" class="filter-form">
        <el-form-item label="处理状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="待分析" value="pending" />
            <el-option label="已分析" value="analyzed" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已驳回" value="rejected" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="差异类型">
          <el-select v-model="filterForm.varianceType" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="盘盈" value="surplus" />
            <el-option label="盘亏" value="shortage" />
            <el-option label="质量问题" value="quality" />
            <el-option label="账实不符" value="mismatch" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="重要等级">
          <el-select v-model="filterForm.priority" placeholder="全部等级" clearable style="width: 120px">
            <el-option label="紧急" value="urgent" />
            <el-option label="重要" value="important" />
            <el-option label="普通" value="normal" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="发现时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">查询</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 差异列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <h4>差异处理列表</h4>
        <div class="table-actions">
          <el-radio-group v-model="viewMode" @change="handleViewModeChange">
            <el-radio-button label="list">列表视图</el-radio-button>
            <el-radio-button label="card">卡片视图</el-radio-button>
          </el-radio-group>
          <el-button @click="handleExport" :icon="Download">导出</el-button>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-if="viewMode === 'list'">
        <el-table 
          :data="filteredVariances" 
          v-loading="loading" 
          border 
          stripe
          @selection-change="handleSelectionChange"
          :row-class-name="getRowClassName"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column type="expand" width="40">
            <template #default="{ row }">
              <div class="variance-detail">
                <el-descriptions :column="3" border>
                  <el-descriptions-item label="发现人">{{ row.discoverer }}</el-descriptions-item>
                  <el-descriptions-item label="发现时间">{{ row.discoverTime }}</el-descriptions-item>
                  <el-descriptions-item label="盘点任务">{{ row.taskNo }}</el-descriptions-item>
                  <el-descriptions-item label="差异原因" span="3">{{ row.reason || '待分析' }}</el-descriptions-item>
                  <el-descriptions-item label="处理建议" span="3">{{ row.suggestion || '待分析' }}</el-descriptions-item>
                </el-descriptions>
                
                <div v-if="row.images && row.images.length" class="variance-images">
                  <h5>现场照片</h5>
                  <div class="image-list">
                    <el-image
                      v-for="(img, index) in row.images"
                      :key="index"
                      :src="img"
                      :preview-src-list="row.images"
                      style="width: 100px; height: 100px; margin-right: 10px"
                    />
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="varianceNo" label="差异编号" width="140" fixed="left" />
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="location" label="库位" width="120" />
          <el-table-column prop="batchNo" label="批次号" width="120" />
          
          <el-table-column prop="varianceType" label="差异类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getVarianceTypeTag(row.varianceType)" size="small">
                {{ getVarianceTypeName(row.varianceType) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="差异数量" width="120" align="right">
            <template #default="{ row }">
              <span :class="getVarianceClass(row.varianceQuantity)">
                {{ row.varianceQuantity > 0 ? '+' : '' }}{{ row.varianceQuantity }}
              </span>
            </template>
          </el-table-column>
          
          <el-table-column prop="varianceAmount" label="差异金额" width="120" align="right">
            <template #default="{ row }">
              <span :class="getVarianceClass(row.varianceAmount)">
                {{ row.varianceAmount > 0 ? '+' : '' }}¥{{ Math.abs(row.varianceAmount).toLocaleString() }}
              </span>
            </template>
          </el-table-column>
          
          <el-table-column prop="priority" label="重要等级" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getPriorityTagType(row.priority)" size="small">
                {{ getPriorityName(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="status" label="处理状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusName(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="processor" label="处理人" width="100" />
          <el-table-column prop="processTime" label="处理时间" width="160" />
          
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button v-if="row.status === 'pending'" type="primary" link @click="handleAnalyze(row)">
                分析
              </el-button>
              <el-button v-if="row.status === 'analyzed'" type="success" link @click="handleApprove(row)">
                审批
              </el-button>
              <el-button v-if="row.status === 'processing'" type="warning" link @click="handleComplete(row)">
                完成
              </el-button>
              <el-button type="info" link @click="handleViewDetail(row)">详情</el-button>
              <el-dropdown>
                <el-button type="info" link>
                  更多<el-icon><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="handleCreateAdjustment(row)">创建调整</el-dropdown-item>
                    <el-dropdown-item @click="handleViewHistory(row)">查看历史</el-dropdown-item>
                    <el-dropdown-item @click="handleReject(row)" divided>驳回</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-else class="card-view">
        <el-row :gutter="20">
          <el-col :span="8" v-for="variance in filteredVariances" :key="variance.id">
            <div class="variance-card" :class="getVarianceCardClass(variance)">
              <div class="card-header">
                <div class="card-title">
                  <span class="variance-no">{{ variance.varianceNo }}</span>
                  <el-tag :type="getStatusTagType(variance.status)" size="small">
                    {{ getStatusName(variance.status) }}
                  </el-tag>
                </div>
                <div class="card-meta">
                  <el-tag :type="getPriorityTagType(variance.priority)" size="small">
                    {{ getPriorityName(variance.priority) }}
                  </el-tag>
                </div>
              </div>
              
              <div class="card-content">
                <div class="material-info">
                  <div class="material-name">{{ variance.materialName }}</div>
                  <div class="material-code">{{ variance.materialCode }}</div>
                  <div class="location-batch">{{ variance.location }} | {{ variance.batchNo }}</div>
                </div>
                
                <div class="variance-info">
                  <div class="variance-quantity" :class="getVarianceClass(variance.varianceQuantity)">
                    {{ variance.varianceQuantity > 0 ? '+' : '' }}{{ variance.varianceQuantity }}
                  </div>
                  <div class="variance-amount" :class="getVarianceClass(variance.varianceAmount)">
                    {{ variance.varianceAmount > 0 ? '+' : '' }}¥{{ Math.abs(variance.varianceAmount).toLocaleString() }}
                  </div>
                </div>
              </div>
              
              <div class="card-footer">
                <div class="card-time">{{ variance.discoverTime }}</div>
                <div class="card-actions">
                  <el-button-group size="small">
                    <el-button type="primary" @click="handleAnalyze(variance)" v-if="variance.status === 'pending'">
                      分析
                    </el-button>
                    <el-button type="success" @click="handleApprove(variance)" v-if="variance.status === 'analyzed'">
                      审批
                    </el-button>
                    <el-button type="info" @click="handleViewDetail(variance)">
                      详情
                    </el-button>
                  </el-button-group>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100, 200]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 差异分析对话框 -->
    <el-dialog v-model="analyzeDialogVisible" title="差异分析" width="700px">
      <div v-if="currentVariance">
        <el-descriptions :column="2" border style="margin-bottom: 20px">
          <el-descriptions-item label="差异编号">{{ currentVariance.varianceNo }}</el-descriptions-item>
          <el-descriptions-item label="物料名称">{{ currentVariance.materialName }}</el-descriptions-item>
          <el-descriptions-item label="差异数量">
            <span :class="getVarianceClass(currentVariance.varianceQuantity)">
              {{ currentVariance.varianceQuantity > 0 ? '+' : '' }}{{ currentVariance.varianceQuantity }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="差异金额">
            <span :class="getVarianceClass(currentVariance.varianceAmount)">
              {{ currentVariance.varianceAmount > 0 ? '+' : '' }}¥{{ Math.abs(currentVariance.varianceAmount).toLocaleString() }}
            </span>
          </el-descriptions-item>
        </el-descriptions>

        <el-form :model="analyzeForm" :rules="analyzeRules" ref="analyzeFormRef" label-width="120px">
          <el-form-item label="差异原因" prop="reason">
            <el-select v-model="analyzeForm.reason" placeholder="请选择差异原因" style="width: 100%">
              <el-option label="盘点错误" value="count_error" />
              <el-option label="系统录入错误" value="system_error" />
              <el-option label="货物损耗" value="loss" />
              <el-option label="货物盗失" value="theft" />
              <el-option label="供应商多发少发" value="supplier_error" />
              <el-option label="客户退货未入账" value="return_error" />
              <el-option label="库位调整" value="location_adjust" />
              <el-option label="其他原因" value="other" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="详细说明" prop="description">
            <el-input 
              type="textarea" 
              v-model="analyzeForm.description" 
              :rows="4"
              placeholder="请详细描述差异产生的原因和背景"
            />
          </el-form-item>
          
          <el-form-item label="处理建议" prop="suggestion">
            <el-select v-model="analyzeForm.suggestion" placeholder="请选择处理建议" style="width: 100%">
              <el-option label="账务调整" value="account_adjust" />
              <el-option label="重新盘点" value="recount" />
              <el-option label="实物调整" value="physical_adjust" />
              <el-option label="供应商赔偿" value="supplier_compensation" />
              <el-option label="保险理赔" value="insurance_claim" />
              <el-option label="责任追究" value="responsibility" />
              <el-option label="接受差异" value="accept" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="建议说明">
            <el-input 
              type="textarea" 
              v-model="analyzeForm.suggestionDetail" 
              :rows="3"
              placeholder="请详细说明处理建议"
            />
          </el-form-item>
          
          <el-form-item label="重要等级">
            <el-radio-group v-model="analyzeForm.priority">
              <el-radio label="urgent">紧急</el-radio>
              <el-radio label="important">重要</el-radio>
              <el-radio label="normal">普通</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="analyzeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveAnalyze" :loading="saveLoading">
          保存分析
        </el-button>
      </template>
    </el-dialog>

    <!-- 调整申请对话框 -->
    <el-dialog v-model="adjustmentDialogVisible" title="库存调整申请" width="600px">
      <el-form :model="adjustmentForm" :rules="adjustmentRules" ref="adjustmentFormRef" label-width="120px">
        <el-form-item label="调整类型" prop="type">
          <el-radio-group v-model="adjustmentForm.type">
            <el-radio label="increase">增加</el-radio>
            <el-radio label="decrease">减少</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="adjustmentForm.materialCode" placeholder="请输入或扫描物料编码" />
        </el-form-item>
        
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="adjustmentForm.materialName" placeholder="请输入物料名称" />
        </el-form-item>
        
        <el-form-item label="库位" prop="location">
          <el-input v-model="adjustmentForm.location" placeholder="请输入库位编码" />
        </el-form-item>
        
        <el-form-item label="批次号">
          <el-input v-model="adjustmentForm.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="调整数量" prop="quantity">
          <el-input-number 
            v-model="adjustmentForm.quantity" 
            :min="1" 
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="调整原因" prop="reason">
          <el-select v-model="adjustmentForm.reason" placeholder="请选择调整原因" style="width: 100%">
            <el-option label="盘点差异调整" value="stocktaking" />
            <el-option label="损耗调整" value="loss" />
            <el-option label="质量问题调整" value="quality" />
            <el-option label="系统错误调整" value="system" />
            <el-option label="其他调整" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="调整说明" prop="description">
          <el-input 
            type="textarea" 
            v-model="adjustmentForm.description" 
            :rows="3"
            placeholder="请详细说明调整原因"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="adjustmentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveAdjustment" :loading="saveLoading">
          提交申请
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="差异详情" width="900px">
      <div v-if="currentVariance">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="差异编号">{{ currentVariance.varianceNo }}</el-descriptions-item>
              <el-descriptions-item label="物料编码">{{ currentVariance.materialCode }}</el-descriptions-item>
              <el-descriptions-item label="物料名称">{{ currentVariance.materialName }}</el-descriptions-item>
              <el-descriptions-item label="库位">{{ currentVariance.location }}</el-descriptions-item>
              <el-descriptions-item label="批次号">{{ currentVariance.batchNo }}</el-descriptions-item>
              <el-descriptions-item label="差异类型">
                <el-tag :type="getVarianceTypeTag(currentVariance.varianceType)">
                  {{ getVarianceTypeName(currentVariance.varianceType) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="系统库存">{{ currentVariance.systemStock }}</el-descriptions-item>
              <el-descriptions-item label="实盘数量">{{ currentVariance.actualStock }}</el-descriptions-item>
              <el-descriptions-item label="差异数量">
                <span :class="getVarianceClass(currentVariance.varianceQuantity)">
                  {{ currentVariance.varianceQuantity > 0 ? '+' : '' }}{{ currentVariance.varianceQuantity }}
                </span>
              </el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>

          <el-tab-pane label="处理记录" name="process">
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in processHistory"
                :key="index"
                :timestamp="record.time"
                :type="getProcessType(record.type)"
                placement="top"
              >
                <div class="process-content">
                  <div class="process-title">{{ record.title }}</div>
                  <div class="process-description">{{ record.description }}</div>
                  <div class="process-operator">操作人：{{ record.operator }}</div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </el-tab-pane>

          <el-tab-pane label="附件资料" name="attachments">
            <div v-if="currentVariance.images && currentVariance.images.length" class="attachment-images">
              <h5>现场照片</h5>
              <el-image
                v-for="(img, index) in currentVariance.images"
                :key="index"
                :src="img"
                :preview-src-list="currentVariance.images"
                style="width: 150px; height: 150px; margin: 10px"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Operation,
  Search,
  Refresh,
  Download,
  ArrowDown,
  TrendCharts,
  WarningFilled,
  CircleCheck,
  Clock
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const viewMode = ref<'list' | 'card'>('list')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const activeTab = ref('basic')

const analyzeDialogVisible = ref(false)
const adjustmentDialogVisible = ref(false)
const detailDialogVisible = ref(false)

const currentVariance = ref<any>(null)
const selectedVariances = ref<any[]>([])

const analyzeFormRef = ref()
const adjustmentFormRef = ref()

// 筛选表单
const filterForm = reactive({
  status: '',
  varianceType: '',
  priority: '',
  dateRange: []
})

// 分析表单
const analyzeForm = reactive({
  reason: '',
  description: '',
  suggestion: '',
  suggestionDetail: '',
  priority: 'normal'
})

const analyzeRules = {
  reason: [{ required: true, message: '请选择差异原因', trigger: 'change' }],
  description: [{ required: true, message: '请输入详细说明', trigger: 'blur' }],
  suggestion: [{ required: true, message: '请选择处理建议', trigger: 'change' }]
}

// 调整申请表单
const adjustmentForm = reactive({
  type: 'increase',
  materialCode: '',
  materialName: '',
  location: '',
  batchNo: '',
  quantity: 1,
  reason: '',
  description: ''
})

const adjustmentRules = {
  type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  materialCode: [{ required: true, message: '请输入物料编码', trigger: 'blur' }],
  materialName: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  location: [{ required: true, message: '请输入库位', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择调整原因', trigger: 'change' }],
  description: [{ required: true, message: '请输入调整说明', trigger: 'blur' }]
}

// 统计数据
const varianceStatistics = ref([
  {
    type: 'total',
    label: '总差异数',
    value: '245',
    icon: 'TrendCharts',
    amount: null
  },
  {
    type: 'pending',
    label: '待处理',
    value: '89',
    icon: 'Clock',
    amount: 125000
  },
  {
    type: 'processing',
    label: '处理中',
    value: '56',
    icon: 'WarningFilled',
    amount: 89000
  },
  {
    type: 'completed',
    label: '已完成',
    value: '100',
    icon: 'CircleCheck',
    amount: 156000
  }
])

// 差异数据
const variancesData = ref([
  {
    id: '1',
    varianceNo: 'VAR202401001',
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    location: 'A01-01-01',
    batchNo: 'BATCH001',
    varianceType: 'shortage',
    systemStock: 90,
    actualStock: 85,
    varianceQuantity: -5,
    varianceAmount: -14000,
    priority: 'important',
    status: 'pending',
    discoverer: '张三',
    discoverTime: '2024-01-18 14:30:00',
    processor: '',
    processTime: '',
    taskNo: 'TASK001',
    reason: '',
    suggestion: '',
    images: []
  },
  {
    id: '2',
    varianceNo: 'VAR202401002',
    materialCode: 'MAT003',
    materialName: '包装纸箱',
    location: 'A01-01-03',
    batchNo: 'BATCH003',
    varianceType: 'surplus',
    systemStock: 190,
    actualStock: 200,
    varianceQuantity: 10,
    varianceAmount: 32,
    priority: 'normal',
    status: 'analyzed',
    discoverer: '张三',
    discoverTime: '2024-01-18 14:20:00',
    processor: '李四',
    processTime: '2024-01-18 16:30:00',
    taskNo: 'TASK001',
    reason: '供应商多发',
    suggestion: '账务调整',
    images: []
  },
  {
    id: '3',
    varianceNo: 'VAR202401003',
    materialCode: 'MAT005',
    materialName: '塑料颗粒',
    location: 'A01-01-05',
    batchNo: 'BATCH005',
    varianceType: 'mismatch',
    systemStock: 800,
    actualStock: 0,
    varianceQuantity: -800,
    varianceAmount: -6800,
    priority: 'urgent',
    status: 'processing',
    discoverer: '王五',
    discoverTime: '2024-01-17 10:15:00',
    processor: '赵六',
    processTime: '2024-01-18 09:00:00',
    taskNo: 'TASK002',
    reason: '库位物料丢失',
    suggestion: '重新盘点',
    images: []
  },
  {
    id: '4',
    varianceNo: 'VAR202401004',
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    location: 'A01-01-02',
    batchNo: 'BATCH002',
    varianceType: 'quality',
    systemStock: 120,
    actualStock: 115,
    varianceQuantity: -5,
    varianceAmount: -62.5,
    priority: 'important',
    status: 'completed',
    discoverer: '李四',
    discoverTime: '2024-01-17 15:45:00',
    processor: '钱七',
    processTime: '2024-01-18 11:20:00',
    taskNo: 'TASK001',
    reason: '产品质量问题',
    suggestion: '质量问题调整',
    images: []
  }
])

// 处理历史
const processHistory = ref([
  {
    time: '2024-01-18 16:30:00',
    type: 'success',
    title: '差异分析完成',
    description: '确认为供应商多发，建议进行账务调整',
    operator: '李四'
  },
  {
    time: '2024-01-18 14:20:00',
    type: 'info',
    title: '发现差异',
    description: '盘点时发现包装纸箱数量超出系统记录10个',
    operator: '张三'
  }
])

// 计算属性
const filteredVariances = computed(() => {
  let filtered = variancesData.value
  
  if (filterForm.status) {
    filtered = filtered.filter(item => item.status === filterForm.status)
  }
  
  if (filterForm.varianceType) {
    filtered = filtered.filter(item => item.varianceType === filterForm.varianceType)
  }
  
  if (filterForm.priority) {
    filtered = filtered.filter(item => item.priority === filterForm.priority)
  }
  
  return filtered
})

// 方法
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    total.value = filteredVariances.value.length
    ElMessage.success('查询完成')
  }, 800)
}

const handleReset = () => {
  Object.keys(filterForm).forEach(key => {
    if (key === 'dateRange') {
      filterForm[key] = []
    } else {
      filterForm[key] = ''
    }
  })
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('差异数据导出成功')
}

const handleBatchProcess = () => {
  if (selectedVariances.value.length === 0) {
    ElMessage.warning('请先选择要处理的差异')
    return
  }
  ElMessage.success(`批量处理${selectedVariances.value.length}个差异`)
}

const handleSelectionChange = (selection: any[]) => {
  selectedVariances.value = selection
}

const handleViewModeChange = () => {
  currentPage.value = 1
}

const handleAnalyze = (variance: any) => {
  currentVariance.value = variance
  Object.assign(analyzeForm, {
    reason: variance.reason || '',
    description: '',
    suggestion: variance.suggestion || '',
    suggestionDetail: '',
    priority: variance.priority
  })
  analyzeDialogVisible.value = true
}

const handleApprove = (variance: any) => {
  ElMessageBox.confirm(`确定要审批通过差异 "${variance.varianceNo}" 吗？`, '审批确认').then(() => {
    variance.status = 'processing'
    variance.processor = '当前用户'
    variance.processTime = new Date().toLocaleString()
    ElMessage.success('审批通过，差异进入处理流程')
  })
}

const handleComplete = (variance: any) => {
  ElMessageBox.confirm(`确定要完成差异 "${variance.varianceNo}" 的处理吗？`, '完成确认').then(() => {
    variance.status = 'completed'
    variance.processTime = new Date().toLocaleString()
    ElMessage.success('差异处理已完成')
  })
}

const handleViewDetail = (variance: any) => {
  currentVariance.value = variance
  detailDialogVisible.value = true
}

const handleCreateAdjustment = (variance: any) => {
  Object.assign(adjustmentForm, {
    type: variance.varianceQuantity > 0 ? 'increase' : 'decrease',
    materialCode: variance.materialCode,
    materialName: variance.materialName,
    location: variance.location,
    batchNo: variance.batchNo,
    quantity: Math.abs(variance.varianceQuantity),
    reason: 'stocktaking',
    description: `基于差异${variance.varianceNo}的库存调整`
  })
  adjustmentDialogVisible.value = true
}

const handleViewHistory = (variance: any) => {
  currentVariance.value = variance
  activeTab.value = 'process'
  detailDialogVisible.value = true
}

const handleReject = (variance: any) => {
  ElMessageBox.prompt('请输入驳回原因', '驳回差异').then(({ value }) => {
    variance.status = 'rejected'
    variance.processor = '当前用户'
    variance.processTime = new Date().toLocaleString()
    ElMessage.success('差异已驳回')
  })
}

const handleSaveAnalyze = () => {
  analyzeFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      saveLoading.value = true
      
      setTimeout(() => {
        saveLoading.value = false
        analyzeDialogVisible.value = false
        
        if (currentVariance.value) {
          currentVariance.value.status = 'analyzed'
          currentVariance.value.reason = getReasonName(analyzeForm.reason)
          currentVariance.value.suggestion = getSuggestionName(analyzeForm.suggestion)
          currentVariance.value.priority = analyzeForm.priority
          currentVariance.value.processor = '当前用户'
          currentVariance.value.processTime = new Date().toLocaleString()
        }
        
        ElMessage.success('差异分析保存成功')
      }, 1000)
    }
  })
}

const handleSaveAdjustment = () => {
  adjustmentFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      saveLoading.value = true
      
      setTimeout(() => {
        saveLoading.value = false
        adjustmentDialogVisible.value = false
        ElMessage.success('库存调整申请已提交')
        
        // 重置表单
        Object.assign(adjustmentForm, {
          type: 'increase',
          materialCode: '',
          materialName: '',
          location: '',
          batchNo: '',
          quantity: 1,
          reason: '',
          description: ''
        })
      }, 1000)
    }
  })
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  handleSearch()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  handleSearch()
}

// 辅助方法
const getVarianceTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    surplus: 'success',
    shortage: 'danger',
    quality: 'warning',
    mismatch: 'info'
  }
  return typeMap[type] || ''
}

const getVarianceTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    surplus: '盘盈',
    shortage: '盘亏',
    quality: '质量问题',
    mismatch: '账实不符'
  }
  return nameMap[type] || type
}

const getPriorityTagType = (priority: string) => {
  const typeMap: Record<string, string> = {
    urgent: 'danger',
    important: 'warning',
    normal: 'success'
  }
  return typeMap[priority] || ''
}

const getPriorityName = (priority: string) => {
  const nameMap: Record<string, string> = {
    urgent: '紧急',
    important: '重要',
    normal: '普通'
  }
  return nameMap[priority] || priority
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    analyzed: 'warning',
    processing: 'primary',
    completed: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    pending: '待分析',
    analyzed: '已分析',
    processing: '处理中',
    completed: '已完成',
    rejected: '已驳回'
  }
  return nameMap[status] || status
}

const getVarianceClass = (value: number) => {
  if (value > 0) return 'text-success'
  if (value < 0) return 'text-danger'
  return ''
}

const getRowClassName = ({ row }: any) => {
  return `variance-row-${row.priority}`
}

const getVarianceCardClass = (variance: any) => {
  return `variance-card-${variance.priority}`
}

const getProcessType = (type: string) => {
  const typeMap: Record<string, string> = {
    success: 'success',
    info: 'primary',
    warning: 'warning',
    error: 'danger'
  }
  return typeMap[type] || 'primary'
}

const getReasonName = (reason: string) => {
  const nameMap: Record<string, string> = {
    count_error: '盘点错误',
    system_error: '系统录入错误',
    loss: '货物损耗',
    theft: '货物盗失',
    supplier_error: '供应商多发少发',
    return_error: '客户退货未入账',
    location_adjust: '库位调整',
    other: '其他原因'
  }
  return nameMap[reason] || reason
}

const getSuggestionName = (suggestion: string) => {
  const nameMap: Record<string, string> = {
    account_adjust: '账务调整',
    recount: '重新盘点',
    physical_adjust: '实物调整',
    supplier_compensation: '供应商赔偿',
    insurance_claim: '保险理赔',
    responsibility: '责任追究',
    accept: '接受差异'
  }
  return nameMap[suggestion] || suggestion
}

// 生命周期
onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.variance-processing-container {
  padding: $spacing-lg;
  
  .overview-card {
    margin-bottom: $spacing-lg;
    
    .overview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .header-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .variance-statistics {
      .stat-item {
        display: flex;
        align-items: center;
        padding: $spacing-lg;
        border-radius: $border-radius-base;
        color: white;
        
        &.stat-total {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        &.stat-pending {
          background: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%);
          color: #2d3436;
        }
        
        &.stat-processing {
          background: linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%);
          color: #2d3436;
        }
        
        &.stat-completed {
          background: linear-gradient(135deg, #00b894 0%, #00cec9 100%);
        }
        
        .stat-icon {
          margin-right: $spacing-md;
          opacity: 0.8;
        }
        
        .stat-content {
          flex: 1;
          
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: $spacing-xs;
          }
          
          .stat-label {
            font-size: $font-size-base;
            margin-bottom: $spacing-xs;
            opacity: 0.9;
          }
          
          .stat-amount {
            font-size: $font-size-sm;
            opacity: 0.8;
          }
        }
      }
    }
  }
  
  .filter-card,
  .table-card {
    margin-bottom: $spacing-lg;
    
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .table-actions {
        display: flex;
        gap: $spacing-sm;
        align-items: center;
      }
    }
  }
  
  .variance-detail {
    padding: $spacing-md;
    background-color: $bg-color;
    border-radius: $border-radius-base;
    
    .variance-images {
      margin-top: $spacing-lg;
      
      h5 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }
      
      .image-list {
        display: flex;
        flex-wrap: wrap;
        gap: $spacing-sm;
      }
    }
  }
  
  .card-view {
    .variance-card {
      border: 1px solid $border-color;
      border-radius: $border-radius-base;
      margin-bottom: $spacing-md;
      transition: all $transition-duration;
      
      &:hover {
        box-shadow: $box-shadow-light;
        transform: translateY(-2px);
      }
      
      &.variance-card-urgent {
        border-left: 4px solid $error-color;
      }
      
      &.variance-card-important {
        border-left: 4px solid $warning-color;
      }
      
      &.variance-card-normal {
        border-left: 4px solid $success-color;
      }
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: $spacing-md $spacing-md $spacing-sm;
        
        .card-title {
          display: flex;
          align-items: center;
          gap: $spacing-sm;
          
          .variance-no {
            font-weight: 500;
            color: $text-primary;
          }
        }
      }
      
      .card-content {
        padding: 0 $spacing-md $spacing-sm;
        
        .material-info {
          .material-name {
            font-weight: 500;
            color: $text-primary;
            margin-bottom: $spacing-xs;
          }
          
          .material-code {
            color: $primary-color;
            font-size: $font-size-sm;
            margin-bottom: $spacing-xs;
          }
          
          .location-batch {
            color: $text-secondary;
            font-size: $font-size-sm;
          }
        }
        
        .variance-info {
          margin-top: $spacing-md;
          display: flex;
          justify-content: space-between;
          align-items: center;
          
          .variance-quantity {
            font-size: 18px;
            font-weight: bold;
          }
          
          .variance-amount {
            font-weight: 500;
          }
        }
      }
      
      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: $spacing-sm $spacing-md;
        border-top: 1px solid $border-color-light;
        background-color: $bg-color;
        border-radius: 0 0 $border-radius-base $border-radius-base;
        
        .card-time {
          font-size: $font-size-sm;
          color: $text-secondary;
        }
      }
    }
  }
  
  .process-content {
    .process-title {
      font-weight: 500;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }
    
    .process-description {
      color: $text-secondary;
      margin-bottom: $spacing-xs;
    }
    
    .process-operator {
      color: $text-disabled;
      font-size: $font-size-sm;
    }
  }
  
  .attachment-images {
    h5 {
      margin-bottom: $spacing-md;
      color: $text-primary;
    }
  }
  
  .text-success {
    color: $success-color;
    font-weight: 500;
  }
  
  .text-danger {
    color: $error-color;
    font-weight: 500;
  }
  
  :deep(.variance-row-urgent) {
    background-color: rgba(245, 34, 45, 0.05);
  }
  
  :deep(.variance-row-important) {
    background-color: rgba(250, 173, 20, 0.05);
  }
  
  :deep(.variance-row-normal) {
    background-color: rgba(82, 196, 26, 0.05);
  }
  
  .pagination {
    margin-top: $spacing-lg;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .variance-processing-container {
    padding: $spacing-md;
    
    .overview-header,
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .variance-statistics {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .card-view {
      .el-col {
        span: 24;
      }
    }
  }
}
</style>