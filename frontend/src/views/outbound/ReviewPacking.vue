<template>
  <div class="review-packing-container">
    <!-- 工作台信息 -->
    <el-card class="workstation-card">
      <div class="workstation-header">
        <div class="workstation-info">
          <h3>复核包装工作台</h3>
          <el-tag type="success" size="large">工作站: {{ currentWorkstation }}</el-tag>
        </div>
        <div class="workstation-actions">
          <el-button type="primary" @click="selectOrderDialogVisible = true" :icon="Select">
            选择出库单
          </el-button>
          <el-button type="success" @click="handleCompleteOrder" :icon="CircleCheck" :disabled="!currentOrder">
            完成复核
          </el-button>
        </div>
      </div>

      <div v-if="currentOrder" class="order-summary">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="出库单号" :value="currentOrder.orderNo" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="客户名称" :value="currentOrder.customerName" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="复核进度" :value="reviewProgress" suffix="%" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="包装进度" :value="packingProgress" suffix="%" />
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 扫码复核区域 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="scan-review-card">
          <div class="card-header">
            <h4>扫码复核</h4>
            <el-switch 
              v-model="autoReview" 
              active-text="自动复核"
              inactive-text="手动复核"
            />
          </div>
          
          <div class="scan-area">
            <el-form :inline="true">
              <el-form-item label="扫描条码：">
                <el-input 
                  v-model="scanCode"
                  placeholder="请扫描物料条码"
                  @keyup.enter="handleScanReview"
                  ref="scanInput"
                  style="width: 300px;"
                  clearable
                >
                  <template #append>
                    <el-button @click="handleScanReview" :icon="Search">扫描</el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-form>

            <div class="scan-result" v-if="lastScanResult">
              <el-alert 
                :title="lastScanResult.message"
                :type="lastScanResult.type"
                show-icon
                :closable="false"
              />
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="weight-check-card">
          <div class="card-header">
            <h4>称重复核</h4>
            <el-button type="info" @click="handleConnectScale" :icon="Connection">
              {{ scaleConnected ? '已连接' : '连接电子秤' }}
            </el-button>
          </div>
          
          <div class="weight-area">
            <div class="weight-display">
              <div class="weight-value">{{ currentWeight }}</div>
              <div class="weight-unit">kg</div>
            </div>
            
            <div class="weight-actions">
              <el-button type="primary" @click="handleWeightCheck" :disabled="!currentWeight">
                确认重量
              </el-button>
              <el-button @click="handleTareWeight">去皮重</el-button>
              <el-button @click="handleResetWeight">归零</el-button>
            </div>

            <div v-if="weightCheckResult" class="weight-result">
              <el-tag :type="weightCheckResult.type" size="large">
                {{ weightCheckResult.message }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 复核明细列表 -->
    <el-card v-if="currentOrder" class="review-details-card">
      <div class="card-header">
        <h4>复核明细</h4>
        <div class="header-actions">
          <el-button @click="showAllItems" :type="showAll ? 'primary' : 'default'">
            {{ showAll ? '显示待处理' : '显示全部' }}
          </el-button>
          <el-button type="warning" @click="handleBatchException" :icon="Warning">
            批量异常
          </el-button>
        </div>
      </div>

      <el-table 
        :data="filteredReviewDetails" 
        border 
        stripe
        :row-class-name="getRowClassName"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        
        <el-table-column prop="materialCode" label="物料编码" width="140" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        
        <el-table-column prop="planQty" label="计划数量" width="100" align="right" />
        <el-table-column prop="pickedQty" label="拣货数量" width="100" align="right" />
        <el-table-column prop="reviewedQty" label="复核数量" width="100" align="right">
          <template #default="{ row }">
            <span :class="{ 'completed': row.reviewedQty === row.pickedQty, 'error': row.reviewedQty !== row.pickedQty && row.reviewedQty > 0 }">
              {{ row.reviewedQty }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="containerCode" label="容器" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.containerCode" size="small">{{ row.containerCode }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="weight" label="重量(kg)" width="100" align="right">
          <template #default="{ row }">
            {{ row.weight || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getReviewStatusType(row)" size="small">
              {{ getReviewStatusName(row) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              link 
              @click="handleManualReview(row)"
              :disabled="row.reviewedQty === row.pickedQty"
            >
              手动复核
            </el-button>
            <el-button 
              type="warning" 
              link 
              @click="handleReviewException(row)"
            >
              异常处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 包装区域 -->
    <el-card v-if="currentOrder" class="packing-card">
      <div class="card-header">
        <h4>包装操作</h4>
        <el-button type="success" @click="addPackageDialogVisible = true" :icon="Plus">
          新增包装
        </el-button>
      </div>

      <div class="packing-area">
        <el-row :gutter="16">
          <el-col :span="8" v-for="pkg in packageList" :key="pkg.id">
            <el-card class="package-card" :class="{ active: pkg.id === activePackage }">
              <div class="package-header">
                <span class="package-id">包装 #{{ pkg.id }}</span>
                <el-tag :type="getPackageStatusType(pkg.status)" size="small">
                  {{ getPackageStatusName(pkg.status) }}
                </el-tag>
              </div>
              
              <div class="package-info">
                <div class="info-item">
                  <span class="label">类型:</span>
                  <span class="value">{{ pkg.type }}</span>
                </div>
                <div class="info-item">
                  <span class="label">尺寸:</span>
                  <span class="value">{{ pkg.dimensions }}</span>
                </div>
                <div class="info-item">
                  <span class="label">重量:</span>
                  <span class="value">{{ pkg.weight }}kg</span>
                </div>
                <div class="info-item">
                  <span class="label">物料数:</span>
                  <span class="value">{{ pkg.itemCount }}件</span>
                </div>
              </div>
              
              <div class="package-actions">
                <el-button size="small" @click="selectPackage(pkg.id)">
                  {{ pkg.id === activePackage ? '当前' : '选择' }}
                </el-button>
                <el-button size="small" type="success" @click="handleSealPackage(pkg.id)" :disabled="pkg.status === 'sealed'">
                  封装
                </el-button>
                <el-button size="small" type="danger" @click="handleRemovePackage(pkg.id)">
                  删除
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 选择出库单对话框 -->
    <el-dialog v-model="selectOrderDialogVisible" title="选择复核出库单" width="800px">
      <el-table :data="availableOrders" @row-click="handleSelectOrder">
        <el-table-column prop="orderNo" label="出库单号" />
        <el-table-column prop="customerName" label="客户名称" />
        <el-table-column prop="totalItems" label="物料种类" />
        <el-table-column prop="totalQty" label="总数量" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 手动复核对话框 -->
    <el-dialog v-model="manualReviewDialogVisible" title="手动复核" width="500px">
      <el-form :model="manualReviewForm" label-width="100px">
        <el-form-item label="物料编码">
          <el-input v-model="currentReviewItem.materialCode" readonly />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="currentReviewItem.materialName" readonly />
        </el-form-item>
        <el-form-item label="拣货数量">
          <el-input v-model="currentReviewItem.pickedQty" readonly />
        </el-form-item>
        <el-form-item label="复核数量" required>
          <el-input-number 
            v-model="manualReviewForm.reviewQty" 
            :min="0" 
            :max="currentReviewItem.pickedQty"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="实际重量">
          <el-input-number 
            v-model="manualReviewForm.actualWeight" 
            :precision="2"
            :min="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="包装">
          <el-select v-model="manualReviewForm.packageId" placeholder="选择包装">
            <el-option
              v-for="pkg in packageList"
              :key="pkg.id"
              :label="`包装 #${pkg.id}`"
              :value="pkg.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="manualReviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmManualReview">确认复核</el-button>
      </template>
    </el-dialog>

    <!-- 异常处理对话框 -->
    <el-dialog v-model="exceptionDialogVisible" title="复核异常处理" width="500px">
      <el-form :model="exceptionForm" label-width="100px">
        <el-form-item label="异常类型" required>
          <el-select v-model="exceptionForm.type" placeholder="请选择异常类型">
            <el-option label="数量不符" value="quantity_mismatch" />
            <el-option label="物料错误" value="wrong_material" />
            <el-option label="质量问题" value="quality_issue" />
            <el-option label="包装破损" value="package_damaged" />
            <el-option label="标签问题" value="label_issue" />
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
            <el-radio label="return">退回重拣</el-radio>
            <el-radio label="adjust">数量调整</el-radio>
            <el-radio label="skip">暂时跳过</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" v-if="exceptionForm.solution === 'adjust'">
          <el-input-number 
            v-model="exceptionForm.adjustQty" 
            :min="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exceptionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmException">确认处理</el-button>
      </template>
    </el-dialog>

    <!-- 新增包装对话框 -->
    <el-dialog v-model="addPackageDialogVisible" title="新增包装" width="500px">
      <el-form :model="packageForm" label-width="100px">
        <el-form-item label="包装类型" required>
          <el-select v-model="packageForm.type" placeholder="请选择包装类型">
            <el-option label="纸箱" value="carton" />
            <el-option label="木箱" value="wooden_box" />
            <el-option label="泡沫箱" value="foam_box" />
            <el-option label="编织袋" value="woven_bag" />
            <el-option label="托盘" value="pallet" />
          </el-select>
        </el-form-item>
        <el-form-item label="长(cm)" required>
          <el-input-number v-model="packageForm.length" :min="1" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="宽(cm)" required>
          <el-input-number v-model="packageForm.width" :min="1" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="高(cm)" required>
          <el-input-number v-model="packageForm.height" :min="1" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="毛重(kg)">
          <el-input-number v-model="packageForm.tareWeight" :precision="2" :min="0" controls-position="right" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addPackageDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddPackage">确认添加</el-button>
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
  Search,
  Connection,
  Warning,
  Plus
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const currentWorkstation = ref('RW-001')
const scanCode = ref('')
const scanInput = ref()
const autoReview = ref(true)
const scaleConnected = ref(false)
const currentWeight = ref(0)
const showAll = ref(false)
const activePackage = ref(1)

const selectOrderDialogVisible = ref(false)
const manualReviewDialogVisible = ref(false)
const exceptionDialogVisible = ref(false)
const addPackageDialogVisible = ref(false)

// 当前处理的出库单
const currentOrder = ref<any>(null)
const currentReviewItem = ref<any>({})
const lastScanResult = ref<any>(null)
const weightCheckResult = ref<any>(null)

// 表单数据
const manualReviewForm = reactive({
  reviewQty: 0,
  actualWeight: 0,
  packageId: 1
})

const exceptionForm = reactive({
  type: '',
  description: '',
  solution: 'return',
  adjustQty: 0
})

const packageForm = reactive({
  type: 'carton',
  length: 30,
  width: 20,
  height: 15,
  tareWeight: 0.5
})

// 可用的出库单
const availableOrders = ref([
  {
    id: '1',
    orderNo: 'CK202401180001',
    customerName: '北京科技有限公司',
    totalItems: 5,
    totalQty: 150,
    status: 'picked'
  },
  {
    id: '2',
    orderNo: 'CK202401180002',
    customerName: '上海贸易有限公司',
    totalItems: 3,
    totalQty: 80,
    status: 'picked'
  }
])

// 复核明细
const reviewDetails = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '电子元件A',
    batchNo: 'BATCH001',
    planQty: 50,
    pickedQty: 50,
    reviewedQty: 50,
    containerCode: 'BOX001',
    weight: 2.5
  },
  {
    id: '2',
    materialCode: 'MAT002',
    materialName: '电子元件B',
    batchNo: 'BATCH002',
    planQty: 30,
    pickedQty: 30,
    reviewedQty: 25,
    containerCode: 'BOX001',
    weight: 1.8
  },
  {
    id: '3',
    materialCode: 'MAT003',
    materialName: '包装材料C',
    batchNo: 'BATCH003',
    planQty: 70,
    pickedQty: 70,
    reviewedQty: 0,
    containerCode: 'BOX002',
    weight: 0
  }
])

// 包装列表
const packageList = ref([
  {
    id: 1,
    type: '纸箱',
    dimensions: '40x30x20',
    weight: 5.2,
    itemCount: 2,
    status: 'packing'
  },
  {
    id: 2,
    type: '纸箱',
    dimensions: '35x25x15',
    weight: 2.1,
    itemCount: 1,
    status: 'empty'
  }
])

// 计算属性
const filteredReviewDetails = computed(() => {
  if (showAll.value) {
    return reviewDetails.value
  }
  return reviewDetails.value.filter(item => item.reviewedQty < item.pickedQty)
})

const reviewProgress = computed(() => {
  if (!reviewDetails.value.length) return 0
  const completed = reviewDetails.value.filter(item => item.reviewedQty === item.pickedQty).length
  return Math.round((completed / reviewDetails.value.length) * 100)
})

const packingProgress = computed(() => {
  const sealedPackages = packageList.value.filter(pkg => pkg.status === 'sealed').length
  return packageList.value.length ? Math.round((sealedPackages / packageList.value.length) * 100) : 0
})

// 方法
const handleSelectOrder = (order: any) => {
  currentOrder.value = order
  selectOrderDialogVisible.value = false
  ElMessage.success(`已选择出库单：${order.orderNo}`)
  
  // 聚焦扫码输入框
  nextTick(() => {
    scanInput.value?.focus()
  })
}

const handleScanReview = () => {
  if (!scanCode.value.trim()) {
    ElMessage.warning('请输入扫描码')
    return
  }

  if (!currentOrder.value) {
    ElMessage.warning('请先选择出库单')
    return
  }

  // 模拟扫码复核逻辑
  const reviewItem = reviewDetails.value.find(item => 
    item.materialCode === scanCode.value || item.batchNo === scanCode.value
  )

  if (reviewItem) {
    if (reviewItem.reviewedQty >= reviewItem.pickedQty) {
      lastScanResult.value = {
        type: 'warning',
        message: '该物料已完成复核'
      }
    } else {
      // 自动复核
      if (autoReview.value) {
        reviewItem.reviewedQty = reviewItem.pickedQty
        lastScanResult.value = {
          type: 'success',
          message: `${reviewItem.materialName} 复核完成`
        }
      } else {
        // 手动复核
        currentReviewItem.value = reviewItem
        manualReviewForm.reviewQty = reviewItem.pickedQty
        manualReviewForm.actualWeight = reviewItem.weight || 0
        manualReviewDialogVisible.value = true
        return
      }
    }
  } else {
    lastScanResult.value = {
      type: 'error',
      message: '未找到匹配的物料'
    }
  }

  scanCode.value = ''
}

const handleConnectScale = () => {
  scaleConnected.value = !scaleConnected.value
  if (scaleConnected.value) {
    ElMessage.success('电子秤连接成功')
    // 模拟重量变化
    startWeightSimulation()
  } else {
    ElMessage.info('电子秤已断开')
    currentWeight.value = 0
  }
}

const startWeightSimulation = () => {
  if (scaleConnected.value) {
    // 模拟重量数据
    currentWeight.value = +(Math.random() * 10 + 1).toFixed(2)
    setTimeout(startWeightSimulation, 1000)
  }
}

const handleWeightCheck = () => {
  if (!currentWeight.value) {
    ElMessage.warning('当前无重量数据')
    return
  }

  // 模拟重量检查逻辑
  const expectedWeight = 5.0 // 预期重量
  const tolerance = 0.5 // 允许误差
  const diff = Math.abs(currentWeight.value - expectedWeight)

  if (diff <= tolerance) {
    weightCheckResult.value = {
      type: 'success',
      message: '重量正常'
    }
  } else {
    weightCheckResult.value = {
      type: 'warning',
      message: '重量异常，请检查'
    }
  }

  ElMessage.success(`重量确认：${currentWeight.value}kg`)
}

const handleTareWeight = () => {
  ElMessage.success('去皮重完成')
}

const handleResetWeight = () => {
  currentWeight.value = 0
  ElMessage.success('电子秤已归零')
}

const handleManualReview = (row: any) => {
  currentReviewItem.value = row
  manualReviewForm.reviewQty = row.pickedQty
  manualReviewForm.actualWeight = row.weight || 0
  manualReviewForm.packageId = activePackage.value
  manualReviewDialogVisible.value = true
}

const confirmManualReview = () => {
  if (manualReviewForm.reviewQty < 0) {
    ElMessage.warning('复核数量不能为负数')
    return
  }

  currentReviewItem.value.reviewedQty = manualReviewForm.reviewQty
  currentReviewItem.value.weight = manualReviewForm.actualWeight

  ElMessage.success('手动复核完成')
  manualReviewDialogVisible.value = false
}

const handleReviewException = (row: any) => {
  currentReviewItem.value = row
  exceptionForm.type = ''
  exceptionForm.description = ''
  exceptionForm.solution = 'return'
  exceptionForm.adjustQty = row.reviewedQty
  exceptionDialogVisible.value = true
}

const confirmException = () => {
  if (!exceptionForm.type || !exceptionForm.description) {
    ElMessage.warning('请填写完整的异常信息')
    return
  }

  if (exceptionForm.solution === 'adjust' && exceptionForm.adjustQty >= 0) {
    currentReviewItem.value.reviewedQty = exceptionForm.adjustQty
  }

  ElMessage.success('异常处理已记录')
  exceptionDialogVisible.value = false
}

const selectPackage = (id: number) => {
  activePackage.value = id
  ElMessage.success(`已选择包装 #${id}`)
}

const confirmAddPackage = () => {
  if (!packageForm.type || !packageForm.length || !packageForm.width || !packageForm.height) {
    ElMessage.warning('请填写完整的包装信息')
    return
  }

  const newId = packageList.value.length + 1
  packageList.value.push({
    id: newId,
    type: packageForm.type,
    dimensions: `${packageForm.length}x${packageForm.width}x${packageForm.height}`,
    weight: packageForm.tareWeight,
    itemCount: 0,
    status: 'empty'
  })

  ElMessage.success('包装添加成功')
  addPackageDialogVisible.value = false
  
  // 重置表单
  packageForm.type = 'carton'
  packageForm.length = 30
  packageForm.width = 20
  packageForm.height = 15
  packageForm.tareWeight = 0.5
}

const handleSealPackage = (id: number) => {
  const pkg = packageList.value.find(p => p.id === id)
  if (pkg) {
    pkg.status = 'sealed'
    ElMessage.success(`包装 #${id} 已封装`)
  }
}

const handleRemovePackage = (id: number) => {
  ElMessageBox.confirm('确定要删除此包装吗？', '确认操作').then(() => {
    const index = packageList.value.findIndex(p => p.id === id)
    if (index > -1) {
      packageList.value.splice(index, 1)
      if (activePackage.value === id) {
        activePackage.value = packageList.value[0]?.id || 0
      }
      ElMessage.success('包装已删除')
    }
  })
}

const handleCompleteOrder = () => {
  const pendingCount = reviewDetails.value.filter(item => item.reviewedQty < item.pickedQty).length
  
  if (pendingCount > 0) {
    ElMessageBox.confirm(`还有${pendingCount}项未完成复核，确定要完成吗？`, '确认操作').then(() => {
      ElMessage.success('复核包装已完成')
      router.push('/outbound/list')
    })
  } else {
    ElMessage.success('复核包装已完成')
    router.push('/outbound/list')
  }
}

const showAllItems = () => {
  showAll.value = !showAll.value
}

const handleBatchException = () => {
  ElMessage.info('批量异常处理功能开发中...')
}

// 辅助方法
const getRowClassName = ({ row }: any) => {
  if (row.reviewedQty === row.pickedQty) return 'completed-row'
  if (row.reviewedQty > 0 && row.reviewedQty !== row.pickedQty) return 'exception-row'
  return ''
}

const getReviewStatusType = (row: any) => {
  if (row.reviewedQty === 0) return 'info'
  if (row.reviewedQty === row.pickedQty) return 'success'
  return 'warning'
}

const getReviewStatusName = (row: any) => {
  if (row.reviewedQty === 0) return '待复核'
  if (row.reviewedQty === row.pickedQty) return '已完成'
  return '异常'
}

const getPackageStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    empty: 'info',
    packing: 'warning',
    sealed: 'success'
  }
  return typeMap[status] || 'info'
}

const getPackageStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    empty: '空包装',
    packing: '包装中',
    sealed: '已封装'
  }
  return nameMap[status] || status
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    picked: 'success',
    reviewing: 'warning',
    reviewed: 'success'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    picked: '已拣货',
    reviewing: '复核中',
    reviewed: '已复核'
  }
  return nameMap[status] || status
}

// 生命周期
onMounted(() => {
  // 聚焦扫码输入框
  nextTick(() => {
    scanInput.value?.focus()
  })
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.review-packing-container {
  padding: $spacing-lg;
  
  .workstation-card {
    margin-bottom: $spacing-lg;
    
    .workstation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .workstation-info {
        display: flex;
        align-items: center;
        gap: $spacing-md;
        
        h3 {
          margin: 0;
          color: $text-primary;
        }
      }
      
      .workstation-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .order-summary {
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: $border-radius-base;
    }
  }
  
  .scan-review-card,
  .weight-check-card {
    height: 280px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .scan-area,
    .weight-area {
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: $border-radius-base;
      
      .scan-result,
      .weight-result {
        margin-top: $spacing-md;
      }
    }
    
    .weight-display {
      display: flex;
      justify-content: center;
      align-items: baseline;
      margin-bottom: $spacing-lg;
      
      .weight-value {
        font-size: 48px;
        font-weight: bold;
        color: $primary-color;
        font-family: 'Courier New', monospace;
      }
      
      .weight-unit {
        font-size: 18px;
        color: $text-secondary;
        margin-left: $spacing-xs;
      }
    }
    
    .weight-actions {
      display: flex;
      justify-content: center;
      gap: $spacing-sm;
      margin-bottom: $spacing-md;
    }
  }
  
  .review-details-card {
    margin: $spacing-lg 0;
    
    .card-header {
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
    
    :deep(.exception-row) {
      background-color: #fef3c7;
    }
    
    .completed {
      color: $success-color;
      font-weight: 500;
    }
    
    .error {
      color: $danger-color;
      font-weight: 500;
    }
  }
  
  .packing-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .packing-area {
      .package-card {
        cursor: pointer;
        transition: all $transition-duration;
        margin-bottom: $spacing-md;
        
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
        
        .package-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: $spacing-sm;
          
          .package-id {
            font-weight: 500;
            color: $text-primary;
          }
        }
        
        .package-info {
          margin-bottom: $spacing-md;
          
          .info-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: $spacing-xs;
            font-size: $font-size-sm;
            
            .label {
              color: $text-secondary;
            }
            
            .value {
              color: $text-primary;
              font-weight: 500;
            }
          }
        }
        
        .package-actions {
          display: flex;
          justify-content: space-between;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .review-packing-container {
    padding: $spacing-md;
    
    .workstation-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .scan-review-card,
    .weight-check-card {
      height: auto;
      margin-bottom: $spacing-md;
    }
    
    .packing-area {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
  }
}
</style>