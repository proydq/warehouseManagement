<template>
  <div class="stocktaking-execution-container">
    <!-- 盘点任务工作台 -->
    <el-card class="execution-dashboard">
      <div class="dashboard-header">
        <div class="task-info">
          <h3>盘点执行工作台</h3>
          <div class="task-selector">
            <el-select v-model="currentTaskId" @change="handleTaskChange" placeholder="选择盘点任务" style="width: 300px">
              <el-option 
                v-for="task in availableTasks" 
                :key="task.id" 
                :label="`${task.taskNo} - ${task.planName}`" 
                :value="task.id"
              />
            </el-select>
          </div>
        </div>
        
        <div class="execution-actions" v-if="currentTask">
          <el-button v-if="currentTask.status === 'pending'" type="success" @click="handleStartTask" :icon="VideoPlay">
            开始盘点
          </el-button>
          <el-button v-if="currentTask.status === 'ongoing'" type="warning" @click="handlePauseTask" :icon="VideoPause">
            暂停
          </el-button>
          <el-button v-if="currentTask.status === 'paused'" type="primary" @click="handleResumeTask" :icon="VideoPlay">
            继续
          </el-button>
          <el-button v-if="currentTask.status === 'ongoing'" type="success" @click="handleCompleteTask" :icon="CircleCheck">
            完成任务
          </el-button>
        </div>
      </div>

      <!-- 任务概览 -->
      <div v-if="currentTask" class="task-overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="任务编号" :value="currentTask.taskNo" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="盘点区域" :value="currentTask.area" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="执行进度" :value="currentTask.progress" suffix="%" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="已盘/总数" :value="`${currentTask.completedCount}/${currentTask.totalCount}`" />
          </el-col>
        </el-row>
        
        <div class="progress-bar">
          <el-progress 
            :percentage="currentTask.progress" 
            :status="getProgressStatus(currentTask.progress)"
            :stroke-width="12"
          >
            <template #default="{ percentage }">
              <span class="percentage-value">{{ percentage }}%</span>
            </template>
          </el-progress>
        </div>
      </div>
    </el-card>

    <!-- 盘点操作区 -->
    <el-row :gutter="20" v-if="currentTask">
      <el-col :span="12">
        <el-card class="scanning-card">
          <div class="card-header">
            <h4>扫码盘点</h4>
            <div class="scan-mode-switch">
              <el-radio-group v-model="scanMode" @change="handleScanModeChange">
                <el-radio-button label="normal">正常模式</el-radio-button>
                <el-radio-button label="blind">盲盘模式</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          
          <div class="scanning-area">
            <div class="scan-input-group">
              <el-input 
                v-model="scanCode"
                placeholder="请扫描物料条码或库位编码"
                @keyup.enter="handleScan"
                ref="scanInputRef"
                size="large"
                clearable
              >
                <template #prepend>
                  <el-icon><Expand /></el-icon>
                </template>
                <template #append>
                  <el-button @click="handleScan" :icon="Search">扫描</el-button>
                </template>
              </el-input>
            </div>

            <!-- 扫描结果 -->
            <div class="scan-result" v-if="scanResult">
              <el-alert 
                :title="scanResult.message"
                :type="scanResult.type"
                show-icon
                :closable="false"
              />
              
              <!-- 物料信息展示 -->
              <div v-if="scanResult.material" class="material-info">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="物料编码">{{ scanResult.material.code }}</el-descriptions-item>
                  <el-descriptions-item label="物料名称">{{ scanResult.material.name }}</el-descriptions-item>
                  <el-descriptions-item label="库位">{{ scanResult.material.location }}</el-descriptions-item>
                  <el-descriptions-item label="批次号">{{ scanResult.material.batchNo }}</el-descriptions-item>
                  <el-descriptions-item label="系统库存" v-if="scanMode === 'normal'">
                    {{ scanResult.material.systemStock }}
                  </el-descriptions-item>
                  <el-descriptions-item label="实盘数量">
                    <el-input-number 
                      v-model="actualCount" 
                      :min="0" 
                      controls-position="right"
                      @change="handleCountChange"
                    />
                  </el-descriptions-item>
                </el-descriptions>
                
                <!-- 差异提醒 -->
                <div v-if="scanMode === 'normal' && variance !== 0" class="variance-alert">
                  <el-alert 
                    :title="`库存差异：${variance > 0 ? '+' : ''}${variance}`"
                    :type="variance > 0 ? 'warning' : 'error'"
                    show-icon
                    :closable="false"
                  />
                </div>

                <!-- 操作按钮 -->
                <div class="material-actions">
                  <el-button type="success" @click="handleConfirmCount" :icon="Check">
                    确认数量
                  </el-button>
                  <el-button @click="handleTakePhoto" :icon="Camera">
                    拍照记录
                  </el-button>
                  <el-button type="warning" @click="handleMarkException" :icon="Warning">
                    标记异常
                  </el-button>
                  <el-button @click="handleSkip" :icon="Right">
                    跳过
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 快捷操作 -->
            <div class="quick-actions">
              <el-button @click="handleManualEntry" :icon="Edit">手动录入</el-button>
              <el-button @click="handleBatchEntry" :icon="DocumentAdd">批量录入</el-button>
              <el-button @click="handleLocationChange" :icon="Location">切换库位</el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="summary-card">
          <div class="card-header">
            <h4>盘点汇总</h4>
            <el-button @click="handleRefreshSummary" :icon="Refresh">刷新</el-button>
          </div>
          
          <div class="summary-stats">
            <el-row :gutter="16">
              <el-col :span="12">
                <div class="stat-item positive">
                  <div class="stat-icon">
                    <el-icon><TrendCharts /></el-icon>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ summaryStats.completed }}</div>
                    <div class="stat-label">已盘点</div>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="stat-item warning">
                  <div class="stat-icon">
                    <el-icon><QuestionFilled /></el-icon>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ summaryStats.pending }}</div>
                    <div class="stat-label">待盘点</div>
                  </div>
                </div>
              </el-col>
            </el-row>
            
            <el-row :gutter="16" style="margin-top: 16px;">
              <el-col :span="12">
                <div class="stat-item variance">
                  <div class="stat-icon">
                    <el-icon><WarningFilled /></el-icon>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ summaryStats.variance }}</div>
                    <div class="stat-label">差异项</div>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="stat-item exception">
                  <div class="stat-icon">
                    <el-icon><CircleClose /></el-icon>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ summaryStats.exception }}</div>
                    <div class="stat-label">异常项</div>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>

          <!-- 最近盘点记录 -->
          <div class="recent-records">
            <h5>最近盘点记录</h5>
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in recentRecords.slice(0, 5)"
                :key="index"
                :timestamp="record.time"
                size="small"
                :type="getRecordType(record.type)"
              >
                <div class="record-content">
                  <span class="record-material">{{ record.materialCode }}</span>
                  <span class="record-count">数量：{{ record.count }}</span>
                  <span v-if="record.variance" class="record-variance">
                    差异：{{ record.variance > 0 ? '+' : '' }}{{ record.variance }}
                  </span>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 盘点明细列表 -->
    <el-card v-if="currentTask" class="detail-list-card">
      <div class="card-header">
        <h4>盘点明细列表</h4>
        <div class="list-actions">
          <el-radio-group v-model="listFilter" @change="handleFilterChange">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="completed">已盘</el-radio-button>
            <el-radio-button label="pending">待盘</el-radio-button>
            <el-radio-button label="variance">差异</el-radio-button>
            <el-radio-button label="exception">异常</el-radio-button>
          </el-radio-group>
          <el-button @click="handleExportDetail" :icon="Download">导出</el-button>
        </div>
      </div>

      <el-table :data="filteredDetailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="location" label="库位" width="120" />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        
        <el-table-column prop="systemStock" label="系统库存" width="100" align="right" v-if="scanMode === 'normal'">
          <template #default="{ row }">
            {{ row.systemStock || 0 }}
          </template>
        </el-table-column>
        
        <el-table-column prop="actualStock" label="实盘数量" width="100" align="right">
          <template #default="{ row }">
            <span v-if="row.actualStock !== null">{{ row.actualStock }}</span>
            <span v-else class="text-muted">未盘</span>
          </template>
        </el-table-column>
        
        <el-table-column label="差异" width="100" align="right" v-if="scanMode === 'normal'">
          <template #default="{ row }">
            <span v-if="row.actualStock !== null" :class="getVarianceClass(row.variance)">
              {{ row.variance > 0 ? '+' : '' }}{{ row.variance }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getDetailStatusType(row.status)" size="small">
              {{ getDetailStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="operator" label="盘点人" width="100" />
        <el-table-column prop="countTime" label="盘点时间" width="160" />
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
        
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditDetail(row)" size="small">
              编辑
            </el-button>
            <el-button type="success" link @click="handleRecount(row)" size="small">
              复盘
            </el-button>
            <el-button type="info" link @click="handleViewPhotos(row)" size="small">
              照片
            </el-button>
            <el-button type="danger" link @click="handleDeleteDetail(row)" size="small">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="detailCurrentPage"
        v-model:page-size="detailPageSize"
        :page-sizes="[20, 50, 100, 200]"
        :total="filteredDetailList.length"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <!-- 手动录入对话框 -->
    <el-dialog v-model="manualEntryVisible" title="手动录入" width="600px">
      <el-form :model="manualForm" :rules="manualRules" ref="manualFormRef" label-width="100px">
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="manualForm.materialCode" placeholder="请输入物料编码" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="manualForm.materialName" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item label="库位" prop="location">
          <el-input v-model="manualForm.location" placeholder="请输入库位编码" />
        </el-form-item>
        <el-form-item label="批次号">
          <el-input v-model="manualForm.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        <el-form-item label="实盘数量" prop="actualStock">
          <el-input-number v-model="manualForm.actualStock" :min="0" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="manualForm.remark" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="manualEntryVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveManual">保存</el-button>
      </template>
    </el-dialog>

    <!-- 批量录入对话框 -->
    <el-dialog v-model="batchEntryVisible" title="批量录入" width="800px">
      <div class="batch-entry-content">
        <div class="batch-tips">
          <el-alert 
            title="批量录入说明"
            description="请按照格式输入：物料编码,库位,批次号,实盘数量,备注（用逗号分隔，每行一条记录）"
            type="info"
            show-icon
            :closable="false"
          />
        </div>
        
        <el-input
          type="textarea"
          v-model="batchEntryText"
          :rows="10"
          placeholder="MAT001,A01-01-01,BATCH001,100,正常&#10;MAT002,A01-01-02,BATCH002,50,&#10;..."
        />
        
        <div class="batch-actions">
          <el-button @click="handleParseBatch">解析数据</el-button>
          <el-button type="primary" @click="handleSaveBatch" :disabled="!batchData.length">
            批量保存
          </el-button>
        </div>
        
        <div v-if="batchData.length" class="batch-preview">
          <h5>预览数据（{{ batchData.length }}条）</h5>
          <el-table :data="batchData.slice(0, 10)" border size="small">
            <el-table-column prop="materialCode" label="物料编码" />
            <el-table-column prop="location" label="库位" />
            <el-table-column prop="batchNo" label="批次号" />
            <el-table-column prop="actualStock" label="实盘数量" />
            <el-table-column prop="remark" label="备注" />
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="batchEntryVisible = false">取消</el-button>
      </template>
    </el-dialog>

    <!-- 异常标记对话框 -->
    <el-dialog v-model="exceptionDialogVisible" title="标记异常" width="500px">
      <el-form :model="exceptionForm" label-width="100px">
        <el-form-item label="异常类型">
          <el-select v-model="exceptionForm.type" placeholder="请选择异常类型" style="width: 100%">
            <el-option label="物料损坏" value="damaged" />
            <el-option label="库位错误" value="wrong_location" />
            <el-option label="批次错误" value="wrong_batch" />
            <el-option label="无法盘点" value="cannot_count" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="异常描述">
          <el-input type="textarea" v-model="exceptionForm.description" :rows="3" placeholder="请描述具体异常情况" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="exceptionDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="handleSaveException">确认标记</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  VideoPlay,
  VideoPause,
  CircleCheck,
  Expand,
  Search,
  Check,
  Camera,
  Warning,
  Right,
  Edit,
  DocumentAdd,
  Location,
  Refresh,
  Download,
  TrendCharts,
  QuestionFilled,
  WarningFilled,
  CircleClose
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const currentTaskId = ref('')
const scanMode = ref<'normal' | 'blind'>('normal')
const scanCode = ref('')
const actualCount = ref(0)
const listFilter = ref('all')
const detailCurrentPage = ref(1)
const detailPageSize = ref(20)

const manualEntryVisible = ref(false)
const batchEntryVisible = ref(false)
const exceptionDialogVisible = ref(false)

const scanInputRef = ref()
const manualFormRef = ref()

const scanResult = ref<any>(null)
const currentTask = ref<any>(null)
const batchEntryText = ref('')
const batchData = ref<any[]>([])

// 表单数据
const manualForm = reactive({
  materialCode: '',
  materialName: '',
  location: '',
  batchNo: '',
  actualStock: 0,
  remark: ''
})

const manualRules = {
  materialCode: [{ required: true, message: '请输入物料编码', trigger: 'blur' }],
  materialName: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  location: [{ required: true, message: '请输入库位', trigger: 'blur' }],
  actualStock: [{ required: true, message: '请输入实盘数量', trigger: 'blur' }]
}

const exceptionForm = reactive({
  type: '',
  description: ''
})

// 可用任务数据
const availableTasks = ref([
  {
    id: '1',
    taskNo: 'TASK001',
    planName: 'A类物料循环盘点',
    area: 'A区',
    status: 'ongoing',
    progress: 65,
    completedCount: 156,
    totalCount: 240
  },
  {
    id: '2',
    taskNo: 'TASK002',
    planName: '原料仓抽盘检查',
    area: 'B区',
    status: 'pending',
    progress: 0,
    completedCount: 0,
    totalCount: 85
  }
])

// 汇总统计数据
const summaryStats = ref({
  completed: 156,
  pending: 84,
  variance: 12,
  exception: 3
})

// 最近盘点记录
const recentRecords = ref([
  {
    time: '14:30',
    materialCode: 'MAT001',
    count: 85,
    variance: -5,
    type: 'warning'
  },
  {
    time: '14:25',
    materialCode: 'MAT002',
    count: 120,
    variance: 0,
    type: 'success'
  },
  {
    time: '14:20',
    materialCode: 'MAT003',
    count: 200,
    variance: 10,
    type: 'warning'
  }
])

// 盘点明细数据
const detailList = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    location: 'A01-01-01',
    batchNo: 'BATCH001',
    systemStock: 90,
    actualStock: 85,
    variance: -5,
    status: 'completed',
    operator: '张三',
    countTime: '2024-01-18 14:30:00',
    remark: '发现轻微锈蚀'
  },
  {
    id: '2',
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    location: 'A01-01-02',
    batchNo: 'BATCH002',
    systemStock: 120,
    actualStock: 120,
    variance: 0,
    status: 'completed',
    operator: '张三',
    countTime: '2024-01-18 14:25:00',
    remark: ''
  },
  {
    id: '3',
    materialCode: 'MAT003',
    materialName: '包装纸箱',
    location: 'A01-01-03',
    batchNo: 'BATCH003',
    systemStock: 190,
    actualStock: 200,
    variance: 10,
    status: 'completed',
    operator: '张三',
    countTime: '2024-01-18 14:20:00',
    remark: '多出10个新品'
  },
  {
    id: '4',
    materialCode: 'MAT004',
    materialName: '精密轴承',
    location: 'A01-01-04',
    batchNo: 'BATCH004',
    systemStock: 50,
    actualStock: null,
    variance: null,
    status: 'pending',
    operator: '',
    countTime: '',
    remark: ''
  },
  {
    id: '5',
    materialCode: 'MAT005',
    materialName: '塑料颗粒',
    location: 'A01-01-05',
    batchNo: 'BATCH005',
    systemStock: 800,
    actualStock: null,
    variance: null,
    status: 'exception',
    operator: '',
    countTime: '',
    remark: '库位物料丢失'
  }
])

// 计算属性
const variance = computed(() => {
  if (!scanResult.value?.material || actualCount.value === 0) return 0
  return actualCount.value - scanResult.value.material.systemStock
})

const filteredDetailList = computed(() => {
  if (listFilter.value === 'all') return detailList.value
  
  const filterMap: Record<string, (item: any) => boolean> = {
    completed: (item) => item.status === 'completed',
    pending: (item) => item.status === 'pending',
    variance: (item) => item.variance !== 0 && item.variance !== null,
    exception: (item) => item.status === 'exception'
  }
  
  return detailList.value.filter(filterMap[listFilter.value] || (() => true))
})

// 方法
const handleTaskChange = () => {
  const task = availableTasks.value.find(t => t.id === currentTaskId.value)
  currentTask.value = task
  if (task) {
    ElMessage.success(`已切换到任务：${task.taskNo}`)
    // 重新聚焦扫描输入框
    nextTick(() => {
      scanInputRef.value?.focus()
    })
  }
}

const handleStartTask = () => {
  if (currentTask.value) {
    currentTask.value.status = 'ongoing'
    ElMessage.success('盘点任务已开始')
  }
}

const handlePauseTask = () => {
  if (currentTask.value) {
    currentTask.value.status = 'paused'
    ElMessage.warning('盘点任务已暂停')
  }
}

const handleResumeTask = () => {
  if (currentTask.value) {
    currentTask.value.status = 'ongoing'
    ElMessage.success('盘点任务已继续')
  }
}

const handleCompleteTask = () => {
  ElMessageBox.confirm('确定要完成当前盘点任务吗？', '完成确认').then(() => {
    if (currentTask.value) {
      currentTask.value.status = 'completed'
      currentTask.value.progress = 100
      ElMessage.success('盘点任务已完成')
    }
  })
}

const handleScanModeChange = () => {
  scanResult.value = null
  actualCount.value = 0
  ElMessage.info(`已切换到${scanMode.value === 'blind' ? '盲盘' : '正常'}模式`)
}

const handleScan = () => {
  if (!scanCode.value.trim()) {
    ElMessage.warning('请输入扫描代码')
    return
  }

  // 模拟扫描结果
  const material = detailList.value.find(item => 
    item.materialCode === scanCode.value || 
    item.location === scanCode.value
  )

  if (material) {
    scanResult.value = {
      type: 'success',
      message: `扫描成功：${material.materialName}`,
      material: {
        code: material.materialCode,
        name: material.materialName,
        location: material.location,
        batchNo: material.batchNo,
        systemStock: material.systemStock
      }
    }
    actualCount.value = material.actualStock || material.systemStock || 0
  } else {
    scanResult.value = {
      type: 'error',
      message: '未找到匹配的物料或库位',
      material: null
    }
  }

  // 清空扫描码，准备下次扫描
  if (scanResult.value.material) {
    scanCode.value = ''
  }
}

const handleCountChange = () => {
  // 数量变更时的逻辑处理
}

const handleConfirmCount = () => {
  if (!scanResult.value?.material) {
    ElMessage.warning('请先扫描物料')
    return
  }

  const material = detailList.value.find(item => 
    item.materialCode === scanResult.value.material.code
  )

  if (material) {
    material.actualStock = actualCount.value
    material.variance = actualCount.value - material.systemStock
    material.status = 'completed'
    material.operator = '当前用户'
    material.countTime = new Date().toLocaleString()
    
    // 更新统计
    summaryStats.value.completed++
    summaryStats.value.pending--
    if (material.variance !== 0) {
      summaryStats.value.variance++
    }
    
    // 添加到最近记录
    recentRecords.value.unshift({
      time: new Date().toLocaleTimeString().slice(0, 5),
      materialCode: material.materialCode,
      count: actualCount.value,
      variance: material.variance,
      type: material.variance === 0 ? 'success' : 'warning'
    })
    
    ElMessage.success('盘点数据已确认')
    
    // 重置状态
    scanResult.value = null
    actualCount.value = 0
    
    // 聚焦扫描输入框
    nextTick(() => {
      scanInputRef.value?.focus()
    })
  }
}

const handleTakePhoto = () => {
  ElMessage.info('拍照功能开发中...')
}

const handleMarkException = () => {
  if (!scanResult.value?.material) {
    ElMessage.warning('请先扫描物料')
    return
  }
  exceptionDialogVisible.value = true
}

const handleSkip = () => {
  scanResult.value = null
  actualCount.value = 0
  scanCode.value = ''
  nextTick(() => {
    scanInputRef.value?.focus()
  })
}

const handleManualEntry = () => {
  Object.assign(manualForm, {
    materialCode: '',
    materialName: '',
    location: '',
    batchNo: '',
    actualStock: 0,
    remark: ''
  })
  manualEntryVisible.value = true
}

const handleBatchEntry = () => {
  batchEntryText.value = ''
  batchData.value = []
  batchEntryVisible.value = true
}

const handleLocationChange = () => {
  ElMessage.info('库位切换功能开发中...')
}

const handleRefreshSummary = () => {
  ElMessage.success('汇总数据已刷新')
}

const handleFilterChange = () => {
  detailCurrentPage.value = 1
}

const handleExportDetail = () => {
  ElMessage.success('盘点明细导出成功')
}

const handleEditDetail = (row: any) => {
  ElMessage.info(`编辑盘点记录：${row.materialCode}`)
}

const handleRecount = (row: any) => {
  ElMessage.info(`复盘物料：${row.materialCode}`)
}

const handleViewPhotos = (row: any) => {
  ElMessage.info(`查看照片：${row.materialCode}`)
}

const handleDeleteDetail = (row: any) => {
  ElMessageBox.confirm(`确定要删除盘点记录 "${row.materialCode}" 吗？`, '删除确认').then(() => {
    const index = detailList.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      detailList.value.splice(index, 1)
    }
    ElMessage.success('盘点记录删除成功')
  })
}

const handleSaveManual = () => {
  manualFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      detailList.value.push({
        id: Date.now().toString(),
        ...manualForm,
        systemStock: scanMode.value === 'normal' ? 0 : null,
        variance: scanMode.value === 'normal' ? manualForm.actualStock : null,
        status: 'completed',
        operator: '当前用户',
        countTime: new Date().toLocaleString()
      })
      
      manualEntryVisible.value = false
      ElMessage.success('手动录入成功')
    }
  })
}

const handleParseBatch = () => {
  if (!batchEntryText.value.trim()) {
    ElMessage.warning('请输入批量数据')
    return
  }

  const lines = batchEntryText.value.trim().split('\n')
  const parsed: any[] = []
  
  lines.forEach((line, index) => {
    const parts = line.split(',')
    if (parts.length >= 4) {
      parsed.push({
        materialCode: parts[0]?.trim(),
        location: parts[1]?.trim(),
        batchNo: parts[2]?.trim(),
        actualStock: parseInt(parts[3]?.trim()) || 0,
        remark: parts[4]?.trim() || ''
      })
    }
  })
  
  batchData.value = parsed
  ElMessage.success(`解析成功，共${parsed.length}条数据`)
}

const handleSaveBatch = () => {
  batchData.value.forEach(data => {
    detailList.value.push({
      id: Date.now().toString() + Math.random(),
      materialName: data.materialCode, // 简化处理
      ...data,
      systemStock: scanMode.value === 'normal' ? 0 : null,
      variance: scanMode.value === 'normal' ? data.actualStock : null,
      status: 'completed',
      operator: '当前用户',
      countTime: new Date().toLocaleString()
    })
  })
  
  batchEntryVisible.value = false
  ElMessage.success(`批量录入成功，共${batchData.value.length}条`)
}

const handleSaveException = () => {
  if (!exceptionForm.type) {
    ElMessage.warning('请选择异常类型')
    return
  }

  if (scanResult.value?.material) {
    const material = detailList.value.find(item => 
      item.materialCode === scanResult.value.material.code
    )
    
    if (material) {
      material.status = 'exception'
      material.remark = `${getExceptionTypeName(exceptionForm.type)}：${exceptionForm.description}`
      material.operator = '当前用户'
      material.countTime = new Date().toLocaleString()
      
      summaryStats.value.exception++
      summaryStats.value.pending--
      
      ElMessage.success('异常标记成功')
      exceptionDialogVisible.value = false
      
      // 重置状态
      scanResult.value = null
      actualCount.value = 0
      Object.assign(exceptionForm, { type: '', description: '' })
    }
  }
}

// 辅助方法
const getProgressStatus = (progress: number) => {
  if (progress === 100) return 'success'
  if (progress >= 80) return 'warning'
  return 'primary'
}

const getRecordType = (type: string) => {
  const typeMap: Record<string, string> = {
    success: 'success',
    warning: 'warning',
    error: 'danger'
  }
  return typeMap[type] || 'primary'
}

const getVarianceClass = (variance: number) => {
  if (variance > 0) return 'text-warning'
  if (variance < 0) return 'text-danger'
  return 'text-success'
}

const getDetailStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    completed: 'success',
    pending: 'info',
    exception: 'danger',
    variance: 'warning'
  }
  return typeMap[status] || ''
}

const getDetailStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    completed: '已盘',
    pending: '待盘',
    exception: '异常',
    variance: '差异'
  }
  return nameMap[status] || status
}

const getExceptionTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    damaged: '物料损坏',
    wrong_location: '库位错误',
    wrong_batch: '批次错误',
    cannot_count: '无法盘点',
    other: '其他'
  }
  return nameMap[type] || type
}

// 生命周期
onMounted(() => {
  // 默认选择第一个任务
  if (availableTasks.value.length > 0) {
    currentTaskId.value = availableTasks.value[0].id
    handleTaskChange()
  }
  
  // 聚焦扫描输入框
  nextTick(() => {
    scanInputRef.value?.focus()
  })
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.stocktaking-execution-container {
  padding: $spacing-lg;
  
  .execution-dashboard {
    margin-bottom: $spacing-lg;
    
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .task-info {
        display: flex;
        align-items: center;
        gap: $spacing-lg;
        
        h3 {
          margin: 0;
          color: $text-primary;
        }
      }
      
      .execution-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .task-overview {
      .progress-bar {
        margin-top: $spacing-lg;
        
        .percentage-value {
          font-weight: bold;
          color: $primary-color;
        }
      }
    }
  }
  
  .scanning-card,
  .summary-card,
  .detail-list-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4, h5 {
        margin: 0;
        color: $text-primary;
      }
      
      .scan-mode-switch,
      .list-actions {
        display: flex;
        gap: $spacing-sm;
        align-items: center;
      }
    }
  }
  
  .scanning-area {
    .scan-input-group {
      margin-bottom: $spacing-lg;
    }
    
    .scan-result {
      margin-bottom: $spacing-lg;
      
      .material-info {
        margin-top: $spacing-md;
        
        .variance-alert {
          margin: $spacing-md 0;
        }
        
        .material-actions {
          margin-top: $spacing-md;
          display: flex;
          gap: $spacing-sm;
          flex-wrap: wrap;
        }
      }
    }
    
    .quick-actions {
      display: flex;
      gap: $spacing-sm;
      flex-wrap: wrap;
    }
  }
  
  .summary-stats {
    margin-bottom: $spacing-lg;
    
    .stat-item {
      display: flex;
      align-items: center;
      padding: $spacing-md;
      border-radius: $border-radius-base;
      color: white;
      
      &.positive {
        background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
      }
      
      &.warning {
        background: linear-gradient(135deg, #faad14 0%, #ffc53d 100%);
      }
      
      &.variance {
        background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
      }
      
      &.exception {
        background: linear-gradient(135deg, #f5222d 0%, #ff4d4f 100%);
      }
      
      .stat-icon {
        margin-right: $spacing-sm;
        opacity: 0.8;
      }
      
      .stat-content {
        .stat-value {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: $spacing-xs;
        }
        
        .stat-label {
          font-size: $font-size-sm;
          opacity: 0.9;
        }
      }
    }
  }
  
  .recent-records {
    .record-content {
      display: flex;
      gap: $spacing-sm;
      font-size: $font-size-sm;
      
      .record-material {
        font-weight: 500;
        color: $primary-color;
      }
      
      .record-count {
        color: $text-secondary;
      }
      
      .record-variance {
        color: $warning-color;
        font-weight: 500;
      }
    }
  }
  
  .batch-entry-content {
    .batch-tips {
      margin-bottom: $spacing-md;
    }
    
    .batch-actions {
      margin: $spacing-md 0;
      display: flex;
      gap: $spacing-sm;
    }
    
    .batch-preview {
      h5 {
        color: $text-primary;
        margin-bottom: $spacing-sm;
      }
    }
  }
  
  .text-warning {
    color: $warning-color;
    font-weight: 500;
  }
  
  .text-danger {
    color: $error-color;
    font-weight: 500;
  }
  
  .text-success {
    color: $success-color;
  }
  
  .text-muted {
    color: $text-disabled;
    font-style: italic;
  }
  
  .pagination {
    margin-top: $spacing-lg;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .stocktaking-execution-container {
    padding: $spacing-md;
    
    .dashboard-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .card-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .material-actions,
    .quick-actions {
      flex-direction: column;
      
      .el-button {
        width: 100%;
      }
    }
  }
}
</style>