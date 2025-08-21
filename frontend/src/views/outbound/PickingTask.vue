<template>
  <div class="picking-task-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="待分配任务" :value="stats.pending">
            <template #prefix>
              <el-icon><Timer /></el-icon>
            </template>
            <template #suffix>单</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="进行中任务" :value="stats.processing">
            <template #prefix>
              <el-icon><Loading /></el-icon>
            </template>
            <template #suffix>单</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="今日完成" :value="stats.todayCompleted">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
            <template #suffix>单</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="平均效率" :value="stats.avgEfficiency">
            <template #prefix>
              <el-icon><TrendCharts /></el-icon>
            </template>
            <template #suffix>%</template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="任务编号">
          <el-input
            v-model="searchForm.taskNo"
            placeholder="请输入任务编号"
            clearable
          />
        </el-form-item>
        <el-form-item label="出库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入出库单号"
            clearable
          />
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="待分配" value="pending" />
            <el-option label="已分配" value="assigned" />
            <el-option label="进行中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="拣货员">
          <el-select v-model="searchForm.picker" placeholder="全部" clearable filterable>
            <el-option label="张三" value="zhangsan" />
            <el-option label="李四" value="lisi" />
            <el-option label="王五" value="wangwu" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部" clearable>
            <el-option label="普通" value="normal" />
            <el-option label="紧急" value="urgent" />
            <el-option label="特急" value="veryUrgent" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作栏 -->
    <el-card class="table-card">
      <div class="table-header">
        <div class="left-actions">
          <el-button type="primary" @click="handleGenerateTasks" :icon="Plus">
            生成拣货任务
          </el-button>
          <el-button type="success" @click="handleBatchAssign" :icon="User" :disabled="!selectedRows.length">
            批量分配
          </el-button>
          <el-button type="warning" @click="handleOptimizePath" :icon="Location">
            优化路径
          </el-button>
          <el-button @click="handlePrintTasks" :icon="Printer" :disabled="!selectedRows.length">
            打印任务单
          </el-button>
        </div>
        <div class="right-actions">
          <el-radio-group v-model="viewType" @change="handleViewChange">
            <el-radio-button label="list">列表视图</el-radio-button>
            <el-radio-button label="kanban">看板视图</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-if="viewType === 'list'">
        <el-table
          :data="taskList"
          v-loading="loading"
          border
          stripe
          @selection-change="handleSelectionChange"
          class="data-table"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column type="expand">
            <template #default="{ row }">
              <div class="expand-content">
                <h4>拣货明细</h4>
                <el-table :data="row.details" border size="small">
                  <el-table-column prop="locationCode" label="库位" width="120" />
                  <el-table-column prop="materialCode" label="物料编码" width="120" />
                  <el-table-column prop="materialName" label="物料名称" />
                  <el-table-column prop="batchNo" label="批次号" width="120" />
                  <el-table-column prop="planQty" label="计划数量" width="100" align="right" />
                  <el-table-column prop="pickedQty" label="已拣数量" width="100" align="right">
                    <template #default="{ row: detail }">
                      <el-tag :type="detail.pickedQty === detail.planQty ? 'success' : 'warning'">
                        {{ detail.pickedQty }}
                      </el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="taskNo" label="任务编号" min-width="150">
            <template #default="{ row }">
              <el-link type="primary" @click="handleViewTask(row)">{{ row.taskNo }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="orderNo" label="出库单号" min-width="150" />
          <el-table-column prop="waveNo" label="波次号" min-width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="90">
            <template #default="{ row }">
              <el-tag :type="getPriorityType(row.priority)">{{ getPriorityName(row.priority) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="picker" label="拣货员" min-width="100">
            <template #default="{ row }">
              {{ row.picker || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="totalItems" label="品项数" width="80" align="right" />
          <el-table-column prop="totalQty" label="总数量" width="90" align="right" />
          <el-table-column prop="progress" label="进度" min-width="150">
            <template #default="{ row }">
              <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" min-width="160" />
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="handleAssign(row)" v-if="row.status === 'pending'">
                分配
              </el-button>
              <el-button type="success" link @click="handleStart(row)" v-if="row.status === 'assigned'">
                开始
              </el-button>
              <el-button type="primary" link @click="handleExecute(row)" v-if="['assigned', 'processing'].includes(row.status)">
                执行
              </el-button>
              <el-button type="info" link @click="handleViewTask(row)">详情</el-button>
              <el-button type="warning" link @click="handlePrintTask(row)">打印</el-button>
              <el-button type="danger" link @click="handleCancel(row)" v-if="canCancel(row.status)">
                取消
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 看板视图 -->
      <div v-else class="kanban-view">
        <el-row :gutter="20">
          <el-col :span="6" v-for="column in kanbanColumns" :key="column.status">
            <div class="kanban-column">
              <div class="column-header">
                <span class="column-title">{{ column.title }}</span>
                <el-badge :value="column.tasks.length" class="column-count" />
              </div>
              <div class="column-content">
                <draggable
                  v-model="column.tasks"
                  group="tasks"
                  @change="handleDragChange"
                  item-key="id"
                >
                  <template #item="{ element }">
                    <el-card class="task-card" @click="handleViewTask(element)">
                      <div class="task-header">
                        <span class="task-no">{{ element.taskNo }}</span>
                        <el-tag :type="getPriorityType(element.priority)" size="small">
                          {{ getPriorityName(element.priority) }}
                        </el-tag>
                      </div>
                      <div class="task-info">
                        <div class="info-item">
                          <span class="label">出库单：</span>
                          <span class="value">{{ element.orderNo }}</span>
                        </div>
                        <div class="info-item">
                          <span class="label">拣货员：</span>
                          <span class="value">{{ element.picker || '待分配' }}</span>
                        </div>
                        <div class="info-item">
                          <span class="label">品项数：</span>
                          <span class="value">{{ element.totalItems }}</span>
                        </div>
                        <div class="info-item">
                          <span class="label">进度：</span>
                          <el-progress :percentage="element.progress" :show-text="false" />
                        </div>
                      </div>
                      <div class="task-footer">
                        <el-button size="small" type="primary" @click.stop="handleQuickAction(element)">
                          {{ getQuickActionText(element.status) }}
                        </el-button>
                      </div>
                    </el-card>
                  </template>
                </draggable>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 分页 -->
      <el-pagination
        v-if="viewType === 'list'"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 分配对话框 -->
    <el-dialog v-model="assignDialogVisible" title="分配拣货员" width="400px">
      <el-form :model="assignForm" label-width="100px">
        <el-form-item label="拣货员" required>
          <el-select v-model="assignForm.picker" placeholder="请选择拣货员">
            <el-option
              v-for="picker in availablePickers"
              :key="picker.id"
              :label="picker.name"
              :value="picker.id"
            >
              <div style="display: flex; justify-content: space-between;">
                <span>{{ picker.name }}</span>
                <span style="color: #8492a6; font-size: 13px">
                  当前{{ picker.currentTasks }}个任务
                </span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="assignForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAssign">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import draggable from 'vuedraggable'
import {
  Search,
  Refresh,
  Plus,
  User,
  Location,
  Printer,
  Timer,
  Loading,
  CircleCheck,
  TrendCharts
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const viewType = ref<'list' | 'kanban'>('list')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedRows = ref<any[]>([])
const assignDialogVisible = ref(false)

// 统计数据
const stats = reactive({
  pending: 8,
  processing: 5,
  todayCompleted: 32,
  avgEfficiency: 92.5
})

// 搜索表单
const searchForm = reactive({
  taskNo: '',
  orderNo: '',
  status: '',
  picker: '',
  priority: ''
})

// 分配表单
const assignForm = reactive({
  picker: '',
  remark: ''
})

// 可用拣货员
const availablePickers = ref([
  { id: 'zhangsan', name: '张三', currentTasks: 2 },
  { id: 'lisi', name: '李四', currentTasks: 3 },
  { id: 'wangwu', name: '王五', currentTasks: 1 },
  { id: 'zhaoliu', name: '赵六', currentTasks: 0 }
])

// 任务列表数据
const taskList = ref([
  {
    id: '1',
    taskNo: 'PT202401180001',
    orderNo: 'CK202401180001',
    waveNo: 'WV20240118001',
    status: 'pending',
    priority: 'normal',
    picker: '',
    totalItems: 3,
    totalQty: 100,
    progress: 0,
    createTime: '2024-01-18 09:00:00',
    details: [
      {
        locationCode: 'A01-01-01',
        materialCode: 'MAT001',
        materialName: '电子元件A',
        batchNo: 'BATCH001',
        planQty: 50,
        pickedQty: 0
      },
      {
        locationCode: 'A01-02-03',
        materialCode: 'MAT002',
        materialName: '电子元件B',
        batchNo: 'BATCH002',
        planQty: 50,
        pickedQty: 0
      }
    ]
  },
  {
    id: '2',
    taskNo: 'PT202401180002',
    orderNo: 'CK202401180002',
    waveNo: 'WV20240118001',
    status: 'assigned',
    priority: 'urgent',
    picker: '张三',
    totalItems: 5,
    totalQty: 200,
    progress: 0,
    createTime: '2024-01-18 10:00:00',
    details: []
  },
  {
    id: '3',
    taskNo: 'PT202401180003',
    orderNo: 'CK202401180003',
    waveNo: 'WV20240118002',
    status: 'processing',
    priority: 'veryUrgent',
    picker: '李四',
    totalItems: 8,
    totalQty: 500,
    progress: 60,
    createTime: '2024-01-18 11:00:00',
    details: []
  },
  {
    id: '4',
    taskNo: 'PT202401180004',
    orderNo: 'CK202401180004',
    waveNo: 'WV20240118002',
    status: 'completed',
    priority: 'normal',
    picker: '王五',
    totalItems: 4,
    totalQty: 150,
    progress: 100,
    createTime: '2024-01-18 12:00:00',
    details: []
  },
  {
    id: '5',
    taskNo: 'PT202401180005',
    orderNo: 'CK202401180005',
    waveNo: 'WV20240118003',
    status: 'pending',
    priority: 'urgent',
    picker: '',
    totalItems: 6,
    totalQty: 300,
    progress: 0,
    createTime: '2024-01-18 13:00:00',
    details: []
  },
  {
    id: '6',
    taskNo: 'PT202401180006',
    orderNo: 'CK202401180006',
    waveNo: 'WV20240118003',
    status: 'assigned',
    priority: 'normal',
    picker: '赵六',
    totalItems: 2,
    totalQty: 80,
    progress: 0,
    createTime: '2024-01-18 13:30:00',
    details: []
  },
  {
    id: '7',
    taskNo: 'PT202401180007',
    orderNo: 'CK202401180007',
    waveNo: 'WV20240118004',
    status: 'processing',
    priority: 'veryUrgent',
    picker: '陈七',
    totalItems: 10,
    totalQty: 600,
    progress: 45,
    createTime: '2024-01-18 14:00:00',
    details: []
  },
  {
    id: '8',
    taskNo: 'PT202401180008',
    orderNo: 'CK202401180008',
    waveNo: 'WV20240118004',
    status: 'completed',
    priority: 'urgent',
    picker: '黄八',
    totalItems: 3,
    totalQty: 120,
    progress: 100,
    createTime: '2024-01-18 14:30:00',
    details: []
  },
  {
    id: '9',
    taskNo: 'PT202401180009',
    orderNo: 'CK202401180009',
    waveNo: 'WV20240118005',
    status: 'pending',
    priority: 'normal',
    picker: '',
    totalItems: 5,
    totalQty: 250,
    progress: 0,
    createTime: '2024-01-18 15:00:00',
    details: []
  },
  {
    id: '10',
    taskNo: 'PT202401180010',
    orderNo: 'CK202401180010',
    waveNo: 'WV20240118005',
    status: 'processing',
    priority: 'urgent',
    picker: '周九',
    totalItems: 7,
    totalQty: 400,
    progress: 75,
    createTime: '2024-01-18 15:30:00',
    details: []
  }
])

// 看板列数据
const kanbanColumns = computed(() => [
  {
    status: 'pending',
    title: '待分配',
    tasks: taskList.value.filter(t => t.status === 'pending')
  },
  {
    status: 'assigned',
    title: '已分配',
    tasks: taskList.value.filter(t => t.status === 'assigned')
  },
  {
    status: 'processing',
    title: '进行中',
    tasks: taskList.value.filter(t => t.status === 'processing')
  },
  {
    status: 'completed',
    title: '已完成',
    tasks: taskList.value.filter(t => t.status === 'completed')
  }
])

// 方法
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = ''
  })
  handleSearch()
}

const handleGenerateTasks = () => {
  ElMessage.info('生成拣货任务功能开发中...')
}

const handleBatchAssign = () => {
  assignDialogVisible.value = true
}

const handleOptimizePath = () => {
  ElMessage.info('路径优化功能开发中...')
}

const handlePrintTasks = () => {
  ElMessage.info(`打印${selectedRows.value.length}个任务单`)
}

const handleViewChange = (value: string) => {
  viewType.value = value as 'list' | 'kanban'
}

const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

const handleViewTask = (row: any) => {
  router.push(`/outbound/picking/${row.id}`)
}

const handleAssign = (row: any) => {
  assignDialogVisible.value = true
}

const handleStart = (row: any) => {
  row.status = 'processing'
  ElMessage.success('任务已开始')
}

const handleExecute = (row: any) => {
  router.push(`/outbound/picking/${row.id}`)
}

const handlePrintTask = (row: any) => {
  ElMessage.info(`打印任务单：${row.taskNo}`)
}

const handleCancel = (row: any) => {
  ElMessageBox.confirm('确定要取消此拣货任务吗？', '取消确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 'cancelled'
    ElMessage.success('任务已取消')
  })
}

const submitAssign = () => {
  if (!assignForm.picker) {
    ElMessage.warning('请选择拣货员')
    return
  }
  
  ElMessage.success('分配成功')
  assignDialogVisible.value = false
}

const handleDragChange = (evt: any) => {
  console.log('拖拽变化:', evt)
}

const handleQuickAction = (task: any) => {
  switch (task.status) {
    case 'pending':
      handleAssign(task)
      break
    case 'assigned':
      handleStart(task)
      break
    case 'processing':
      handleViewTask(task)
      break
  }
}

const canCancel = (status: string) => {
  return ['pending', 'assigned'].includes(status)
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  handleSearch()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  handleSearch()
}

// 辅助方法
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    assigned: 'warning',
    processing: '',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    pending: '待分配',
    assigned: '已分配',
    processing: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return nameMap[status] || status
}

const getPriorityType = (priority: string) => {
  const typeMap: Record<string, string> = {
    normal: 'info',
    urgent: 'warning',
    veryUrgent: 'danger'
  }
  return typeMap[priority] || 'info'
}

const getPriorityName = (priority: string) => {
  const nameMap: Record<string, string> = {
    normal: '普通',
    urgent: '紧急',
    veryUrgent: '特急'
  }
  return nameMap[priority] || priority
}

const getQuickActionText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '分配',
    assigned: '开始',
    processing: '查看',
    completed: '详情'
  }
  return textMap[status] || '操作'
}

// 生命周期
onMounted(() => {
  total.value = taskList.value.length
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.picking-task-container {
  padding: $spacing-lg;
  
  .stats-row {
    margin-bottom: $spacing-lg;
    
    .stat-card {
      :deep(.el-statistic__head) {
        color: $text-secondary;
      }
      
      :deep(.el-statistic__content) {
        display: flex;
        align-items: center;
      }
    }
  }
  
  .search-card {
    margin-bottom: $spacing-lg;
    
    .search-form {
      .el-form-item {
        margin-bottom: $spacing-md;
      }
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .left-actions,
      .right-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .data-table {
      margin-bottom: $spacing-lg;
      
      .expand-content {
        padding: $spacing-lg;
        
        h4 {
          margin: 0 0 $spacing-md;
          font-size: 14px;
          font-weight: 500;
          color: $text-primary;
        }
      }
    }
    
    .kanban-view {
      .kanban-column {
        .column-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: $spacing-md;
          background-color: $bg-color;
          border-radius: $border-radius-base $border-radius-base 0 0;
          margin-bottom: $spacing-md;
          
          .column-title {
            font-weight: 500;
            color: $text-primary;
          }
        }
        
        .column-content {
          min-height: 400px;
          
          .task-card {
            margin-bottom: $spacing-md;
            cursor: pointer;
            transition: all $transition-duration;
            
            &:hover {
              transform: translateY(-2px);
              box-shadow: $box-shadow-dark;
            }
            
            .task-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: $spacing-sm;
              
              .task-no {
                font-weight: 500;
                color: $primary-color;
              }
            }
            
            .task-info {
              .info-item {
                display: flex;
                align-items: center;
                margin-bottom: $spacing-xs;
                font-size: $font-size-sm;
                
                .label {
                  color: $text-secondary;
                  margin-right: $spacing-xs;
                }
                
                .value {
                  color: $text-primary;
                }
                
                .el-progress {
                  flex: 1;
                }
              }
            }
            
            .task-footer {
              margin-top: $spacing-md;
              padding-top: $spacing-md;
              border-top: 1px solid $border-color;
              text-align: center;
            }
          }
        }
      }
    }
    
    .pagination {
      display: flex;
      justify-content: flex-end;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .picking-task-container {
    padding: $spacing-md;
    
    .stats-row {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      
      .left-actions,
      .right-actions {
        width: 100%;
        justify-content: flex-start;
        flex-wrap: wrap;
      }
    }
  }
}
</style>