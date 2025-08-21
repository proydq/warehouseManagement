<template>
  <div class="picking-execution-container">
    <!-- 任务信息栏 -->
    <el-card class="task-info-card">
      <div class="task-header">
        <div class="task-basic">
          <h3>拣货执行 - {{ currentTask?.taskNo || '未选择任务' }}</h3>
          <el-tag v-if="currentTask" :type="getStatusType(currentTask.status)" size="large">
            {{ getStatusName(currentTask.status) }}
          </el-tag>
        </div>
        <div class="task-actions">
          <el-button v-if="!currentTask" type="primary" @click="selectTaskDialogVisible = true" :icon="Select">
            选择拣货任务
          </el-button>
          <el-button v-else type="success" @click="handleCompleteTask" :icon="CircleCheck">
            完成任务
          </el-button>
          <el-button @click="handlePrintTask" :icon="Printer">打印任务单</el-button>
        </div>
      </div>
      
      <div v-if="currentTask" class="task-details">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="出库单号" :value="currentTask.orderNo" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="优先级">
              <template #default>
                <el-tag :type="getPriorityType(currentTask.priority)">
                  {{ getPriorityName(currentTask.priority) }}
                </el-tag>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="总进度" :value="taskProgress" suffix="%" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="已拣/总计" :value="`${pickedItems}/${totalItems}`" />
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 扫码区域 -->
    <el-card v-if="currentTask" class="scan-card">
      <div class="scan-header">
        <h4>扫码拣货</h4>
        <el-switch 
          v-model="continuousScan" 
          active-text="连续扫码"
          inactive-text="单次扫码"
        />
      </div>
      
      <div class="scan-area">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form :inline="true">
              <el-form-item label="扫码录入：">
                <el-input 
                  v-model="scanCode"
                  placeholder="请扫描或输入条码"
                  @keyup.enter="handleScan"
                  ref="scanInput"
                  style="width: 300px;"
                  clearable
                >
                  <template #append>
                    <el-button @click="handleScan" :icon="Search">扫描</el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-form>
          </el-col>
          <el-col :span="12">
            <div class="current-location">
              <span class="label">当前库位：</span>
              <el-tag v-if="currentLocation" type="success" size="large">
                {{ currentLocation }}
              </el-tag>
              <span v-else class="empty">未确定</span>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 拣货明细列表 -->
    <el-card v-if="currentTask" class="picking-details-card">
      <div class="details-header">
        <h4>拣货明细</h4>
        <div class="header-actions">
          <el-button @click="sortByLocation" :icon="Sort">按库位排序</el-button>
          <el-button @click="showOnlyPending" :type="showPendingOnly ? 'primary' : 'default'">
            {{ showPendingOnly ? '显示全部' : '仅显示待拣' }}
          </el-button>
        </div>
      </div>

      <el-table
        :data="filteredPickingDetails"
        border
        stripe
        :row-class-name="getRowClassName"
        @row-click="handleRowClick"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        
        <el-table-column prop="locationCode" label="库位" width="120" sortable>
          <template #default="{ row }">
            <el-tag 
              :type="row.locationCode === currentLocation ? 'success' : ''"
              :effect="row.locationCode === currentLocation ? 'dark' : 'plain'"
            >
              {{ row.locationCode }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="materialCode" label="物料编码" width="140" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        
        <el-table-column prop="planQty" label="计划拣货" width="100" align="right" />
        
        <el-table-column prop="pickedQty" label="已拣数量" width="100" align="right">
          <template #default="{ row }">
            <span :class="{ 'completed': row.pickedQty === row.planQty }">
              {{ row.pickedQty }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="containerCode" label="容器" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.containerCode" size="small">{{ row.containerCode }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getDetailStatusType(row)" size="small">
              {{ getDetailStatusName(row) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              link 
              @click="handleManualPick(row)"
              :disabled="row.pickedQty === row.planQty"
            >
              手工拣货
            </el-button>
            <el-button 
              type="warning" 
              link 
              @click="handleException(row)"
              v-if="row.pickedQty < row.planQty"
            >
              异常处理
            </el-button>
            <el-button 
              type="info" 
              link 
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 容器管理 -->
    <el-card v-if="currentTask" class="container-card">
      <div class="container-header">
        <h4>容器管理</h4>
        <el-button type="primary" @click="addContainerDialogVisible = true" :icon="Plus">
          添加容器
        </el-button>
      </div>
      
      <div class="container-list">
        <el-row :gutter="16">
          <el-col :span="6" v-for="container in containers" :key="container.code">
            <el-card class="container-item" :class="{ active: container.code === activeContainer }">
              <div class="container-info">
                <div class="container-code">{{ container.code }}</div>
                <div class="container-stats">
                  <span>{{ container.itemCount }}件</span>
                  <span>{{ container.weight }}kg</span>
                </div>
              </div>
              <div class="container-actions">
                <el-button size="small" @click="selectContainer(container.code)">
                  {{ container.code === activeContainer ? '当前' : '选择' }}
                </el-button>
                <el-button size="small" type="danger" @click="handleRemoveContainer(container.code)">
                  移除
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 选择任务对话框 -->
    <el-dialog v-model="selectTaskDialogVisible" title="选择拣货任务" width="800px">
      <el-table :data="availableTasks" @row-click="handleSelectTask">
        <el-table-column prop="taskNo" label="任务编号" />
        <el-table-column prop="orderNo" label="出库单号" />
        <el-table-column prop="priority" label="优先级">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)">{{ getPriorityName(row.priority) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalItems" label="品项数" />
        <el-table-column prop="createTime" label="创建时间" />
      </el-table>
    </el-dialog>

    <!-- 手工拣货对话框 -->
    <el-dialog v-model="manualPickDialogVisible" title="手工拣货" width="500px">
      <el-form :model="manualPickForm" label-width="100px">
        <el-form-item label="物料编码">
          <el-input v-model="currentPickItem.materialCode" readonly />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="currentPickItem.materialName" readonly />
        </el-form-item>
        <el-form-item label="库位">
          <el-input v-model="currentPickItem.locationCode" readonly />
        </el-form-item>
        <el-form-item label="计划数量">
          <el-input v-model="currentPickItem.planQty" readonly />
        </el-form-item>
        <el-form-item label="拣货数量" required>
          <el-input-number 
            v-model="manualPickForm.pickQty" 
            :min="0" 
            :max="currentPickItem.planQty - currentPickItem.pickedQty"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="容器">
          <el-select v-model="manualPickForm.containerCode" placeholder="选择容器">
            <el-option
              v-for="container in containers"
              :key="container.code"
              :label="container.code"
              :value="container.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="manualPickForm.remark" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="manualPickDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmManualPick">确认拣货</el-button>
      </template>
    </el-dialog>

    <!-- 异常处理对话框 -->
    <el-dialog v-model="exceptionDialogVisible" title="异常处理" width="500px">
      <el-form :model="exceptionForm" label-width="100px">
        <el-form-item label="异常类型" required>
          <el-select v-model="exceptionForm.type" placeholder="请选择异常类型">
            <el-option label="库存不足" value="shortage" />
            <el-option label="物料损坏" value="damaged" />
            <el-option label="找不到物料" value="notfound" />
            <el-option label="库位错误" value="wronglocation" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="异常描述" required>
          <el-input 
            v-model="exceptionForm.description" 
            type="textarea" 
            :rows="4"
            placeholder="请详细描述异常情况"
          />
        </el-form-item>
        <el-form-item label="处理方式">
          <el-radio-group v-model="exceptionForm.solution">
            <el-radio label="skip">跳过此项</el-radio>
            <el-radio label="substitute">寻找替代</el-radio>
            <el-radio label="wait">等待处理</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exceptionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmException">确认处理</el-button>
      </template>
    </el-dialog>

    <!-- 添加容器对话框 -->
    <el-dialog v-model="addContainerDialogVisible" title="添加容器" width="400px">
      <el-form :model="containerForm" label-width="80px">
        <el-form-item label="容器编号" required>
          <el-input v-model="containerForm.code" placeholder="请输入或扫描容器编号" />
        </el-form-item>
        <el-form-item label="容器类型">
          <el-select v-model="containerForm.type" placeholder="请选择容器类型">
            <el-option label="周转箱" value="box" />
            <el-option label="托盘" value="pallet" />
            <el-option label="笼车" value="cage" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addContainerDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddContainer">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Select,
  CircleCheck,
  Printer,
  Search,
  Sort,
  Plus
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const scanCode = ref('')
const scanInput = ref()
const continuousScan = ref(false)
const currentLocation = ref('')
const activeContainer = ref('')
const showPendingOnly = ref(false)
const selectTaskDialogVisible = ref(false)
const manualPickDialogVisible = ref(false)
const exceptionDialogVisible = ref(false)
const addContainerDialogVisible = ref(false)

// 当前任务
const currentTask = ref<any>(null)

// 表单数据
const manualPickForm = reactive({
  pickQty: 0,
  containerCode: '',
  remark: ''
})

const exceptionForm = reactive({
  type: '',
  description: '',
  solution: 'skip'
})

const containerForm = reactive({
  code: '',
  type: 'box'
})

const currentPickItem = ref<any>({})

// 可用任务列表
const availableTasks = ref([
  {
    id: '1',
    taskNo: 'PT202401180001',
    orderNo: 'CK202401180001',
    priority: 'urgent',
    totalItems: 5,
    createTime: '2024-01-18 09:00:00'
  },
  {
    id: '2',
    taskNo: 'PT202401180002',
    orderNo: 'CK202401180002',
    priority: 'normal',
    totalItems: 3,
    createTime: '2024-01-18 10:00:00'
  }
])

// 拣货明细
const pickingDetails = ref([
  {
    id: '1',
    locationCode: 'A01-01-01',
    materialCode: 'MAT001',
    materialName: '电子元件A',
    batchNo: 'BATCH001',
    planQty: 50,
    pickedQty: 0,
    containerCode: ''
  },
  {
    id: '2',
    locationCode: 'A01-02-03',
    materialCode: 'MAT002',
    materialName: '电子元件B',
    batchNo: 'BATCH002',
    planQty: 30,
    pickedQty: 15,
    containerCode: 'BOX001'
  },
  {
    id: '3',
    locationCode: 'A01-01-05',
    materialCode: 'MAT003',
    materialName: '包装材料C',
    batchNo: 'BATCH003',
    planQty: 100,
    pickedQty: 100,
    containerCode: 'BOX001'
  }
])

// 容器列表
const containers = ref([
  {
    code: 'BOX001',
    type: 'box',
    itemCount: 2,
    weight: 15.5
  }
])

// 计算属性
const filteredPickingDetails = computed(() => {
  if (showPendingOnly.value) {
    return pickingDetails.value.filter(item => item.pickedQty < item.planQty)
  }
  return pickingDetails.value
})

const taskProgress = computed(() => {
  if (!pickingDetails.value.length) return 0
  const completed = pickingDetails.value.filter(item => item.pickedQty === item.planQty).length
  return Math.round((completed / pickingDetails.value.length) * 100)
})

const pickedItems = computed(() => {
  return pickingDetails.value.filter(item => item.pickedQty === item.planQty).length
})

const totalItems = computed(() => {
  return pickingDetails.value.length
})

// 方法
const handleSelectTask = (task: any) => {
  currentTask.value = task
  selectTaskDialogVisible.value = false
  ElMessage.success(`已选择任务：${task.taskNo}`)
  
  // 聚焦扫码输入框
  nextTick(() => {
    scanInput.value?.focus()
  })
}

const handleScan = () => {
  if (!scanCode.value.trim()) {
    ElMessage.warning('请输入扫描码')
    return
  }

  // 模拟扫码逻辑
  const scannedItem = pickingDetails.value.find(item => 
    item.materialCode === scanCode.value || 
    item.locationCode === scanCode.value ||
    item.batchNo === scanCode.value
  )

  if (scannedItem) {
    if (scannedItem.materialCode === scanCode.value || scannedItem.batchNo === scanCode.value) {
      // 扫描到物料或批次，进行拣货
      handleAutoPickByCode(scannedItem)
    } else if (scannedItem.locationCode === scanCode.value) {
      // 扫描到库位，设置当前库位
      currentLocation.value = scanCode.value
      ElMessage.success(`已定位到库位：${scanCode.value}`)
    }
  } else {
    ElMessage.error('未找到匹配的物料或库位')
  }

  if (continuousScan.value) {
    scanCode.value = ''
  }
}

const handleAutoPickByCode = (item: any) => {
  if (item.pickedQty >= item.planQty) {
    ElMessage.warning('该物料已完成拣货')
    return
  }

  // 自动拣货1个数量
  item.pickedQty += 1
  
  // 如果没有指定容器，使用当前活动容器
  if (!item.containerCode && activeContainer.value) {
    item.containerCode = activeContainer.value
    // 更新容器统计
    const container = containers.value.find(c => c.code === activeContainer.value)
    if (container) {
      container.itemCount += 1
    }
  }

  ElMessage.success(`${item.materialName} 拣货成功，当前数量：${item.pickedQty}`)
}

const handleManualPick = (row: any) => {
  currentPickItem.value = row
  manualPickForm.pickQty = Math.min(1, row.planQty - row.pickedQty)
  manualPickForm.containerCode = activeContainer.value
  manualPickForm.remark = ''
  manualPickDialogVisible.value = true
}

const confirmManualPick = () => {
  if (manualPickForm.pickQty <= 0) {
    ElMessage.warning('拣货数量必须大于0')
    return
  }

  currentPickItem.value.pickedQty += manualPickForm.pickQty
  if (manualPickForm.containerCode) {
    currentPickItem.value.containerCode = manualPickForm.containerCode
    
    // 更新容器统计
    const container = containers.value.find(c => c.code === manualPickForm.containerCode)
    if (container) {
      container.itemCount += 1
    }
  }

  ElMessage.success('手工拣货完成')
  manualPickDialogVisible.value = false
}

const handleException = (row: any) => {
  currentPickItem.value = row
  exceptionForm.type = ''
  exceptionForm.description = ''
  exceptionForm.solution = 'skip'
  exceptionDialogVisible.value = true
}

const confirmException = () => {
  if (!exceptionForm.type || !exceptionForm.description) {
    ElMessage.warning('请填写完整的异常信息')
    return
  }

  ElMessage.success('异常处理已记录')
  exceptionDialogVisible.value = false
}

const selectContainer = (code: string) => {
  activeContainer.value = code
  ElMessage.success(`已选择容器：${code}`)
}

const confirmAddContainer = () => {
  if (!containerForm.code) {
    ElMessage.warning('请输入容器编号')
    return
  }

  if (containers.value.find(c => c.code === containerForm.code)) {
    ElMessage.error('容器编号已存在')
    return
  }

  containers.value.push({
    code: containerForm.code,
    type: containerForm.type,
    itemCount: 0,
    weight: 0
  })

  ElMessage.success('容器添加成功')
  addContainerDialogVisible.value = false
  
  // 清空表单
  containerForm.code = ''
  containerForm.type = 'box'
}

const handleRemoveContainer = (code: string) => {
  ElMessageBox.confirm('确定要移除此容器吗？', '确认操作').then(() => {
    const index = containers.value.findIndex(c => c.code === code)
    if (index > -1) {
      containers.value.splice(index, 1)
      if (activeContainer.value === code) {
        activeContainer.value = ''
      }
      ElMessage.success('容器已移除')
    }
  })
}

const sortByLocation = () => {
  pickingDetails.value.sort((a, b) => a.locationCode.localeCompare(b.locationCode))
  ElMessage.success('已按库位排序')
}

const showOnlyPending = () => {
  showPendingOnly.value = !showPendingOnly.value
}

const handleCompleteTask = () => {
  const pendingCount = pickingDetails.value.filter(item => item.pickedQty < item.planQty).length
  
  if (pendingCount > 0) {
    ElMessageBox.confirm(`还有${pendingCount}项未完成拣货，确定要完成任务吗？`, '确认操作').then(() => {
      ElMessage.success('拣货任务已完成')
      router.push('/outbound/picking')
    })
  } else {
    ElMessage.success('拣货任务已完成')
    router.push('/outbound/picking')
  }
}

const handlePrintTask = () => {
  ElMessage.info('打印拣货任务单')
}

const handleRowClick = (row: any) => {
  if (row.pickedQty < row.planQty) {
    currentLocation.value = row.locationCode
    ElMessage.info(`已定位到库位：${row.locationCode}`)
  }
}

const handleViewDetail = (row: any) => {
  ElMessage.info(`查看物料详情：${row.materialName}`)
}

// 辅助方法
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    assigned: 'warning',
    processing: '',
    completed: 'success'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    pending: '待分配',
    assigned: '已分配',
    processing: '进行中',
    completed: '已完成'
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

const getDetailStatusType = (row: any) => {
  if (row.pickedQty === 0) return 'info'
  if (row.pickedQty < row.planQty) return 'warning'
  return 'success'
}

const getDetailStatusName = (row: any) => {
  if (row.pickedQty === 0) return '待拣'
  if (row.pickedQty < row.planQty) return '部分完成'
  return '已完成'
}

const getRowClassName = ({ row }: any) => {
  if (row.pickedQty === row.planQty) return 'completed-row'
  if (row.pickedQty > 0) return 'partial-row'
  return ''
}

// 生命周期
onMounted(() => {
  // 检查是否从任务列表页面传递了任务ID
  const taskId = router.currentRoute.value.params.id
  if (taskId) {
    const task = availableTasks.value.find(t => t.id === taskId)
    if (task) {
      currentTask.value = task
      nextTick(() => {
        scanInput.value?.focus()
      })
    }
  }
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.picking-execution-container {
  padding: $spacing-lg;
  
  .task-info-card {
    margin-bottom: $spacing-lg;
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .task-basic {
        display: flex;
        align-items: center;
        gap: $spacing-md;
        
        h3 {
          margin: 0;
          color: $text-primary;
        }
      }
      
      .task-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .task-details {
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: $border-radius-base;
    }
  }
  
  .scan-card {
    margin-bottom: $spacing-lg;
    
    .scan-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .scan-area {
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: $border-radius-base;
      
      .current-location {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        
        .label {
          color: $text-secondary;
          font-weight: 500;
        }
        
        .empty {
          color: $text-disabled;
        }
      }
    }
  }
  
  .picking-details-card {
    margin-bottom: $spacing-lg;
    
    .details-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .header-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    :deep(.completed-row) {
      background-color: #f0f9ff;
    }
    
    :deep(.partial-row) {
      background-color: #fefce8;
    }
    
    .completed {
      color: $success-color;
      font-weight: 500;
    }
  }
  
  .container-card {
    .container-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .container-list {
      .container-item {
        cursor: pointer;
        transition: all $transition-duration;
        
        &.active {
          border-color: $primary-color;
          
          :deep(.el-card__body) {
            background-color: lighten($primary-color, 45%);
          }
        }
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: $box-shadow-dark;
        }
        
        .container-info {
          margin-bottom: $spacing-sm;
          
          .container-code {
            font-size: $font-size-lg;
            font-weight: 500;
            color: $text-primary;
            margin-bottom: $spacing-xs;
          }
          
          .container-stats {
            display: flex;
            justify-content: space-between;
            color: $text-secondary;
            font-size: $font-size-sm;
          }
        }
        
        .container-actions {
          display: flex;
          justify-content: space-between;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .picking-execution-container {
    padding: $spacing-md;
    
    .task-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .scan-area {
      :deep(.el-row) {
        flex-direction: column;
        gap: $spacing-md;
      }
    }
    
    .details-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .container-list {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
  }
}
</style>