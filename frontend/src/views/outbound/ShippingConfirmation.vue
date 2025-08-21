<template>
  <div class="shipping-confirmation-container">
    <!-- 发货台信息 -->
    <el-card class="shipping-dock-card">
      <div class="dock-header">
        <div class="dock-info">
          <h3>发货确认工作台</h3>
          <el-tag type="success" size="large">发货台: {{ currentDock }}</el-tag>
        </div>
        <div class="dock-actions">
          <el-button type="primary" @click="selectOrderDialogVisible = true" :icon="Select">
            选择出库单
          </el-button>
          <el-button type="success" @click="handleCompleteShipping" :icon="CircleCheck" :disabled="!currentOrder">
            确认发货
          </el-button>
        </div>
      </div>

      <div v-if="currentOrder" class="order-summary">
        <el-row :gutter="20">
          <el-col :span="4">
            <el-statistic title="出库单号" :value="currentOrder.orderNo" />
          </el-col>
          <el-col :span="4">
            <el-statistic title="客户名称" :value="currentOrder.customerName" />
          </el-col>
          <el-col :span="4">
            <el-statistic title="包装件数" :value="totalPackages" suffix="件" />
          </el-col>
          <el-col :span="4">
            <el-statistic title="总重量" :value="totalWeight" suffix="kg" />
          </el-col>
          <el-col :span="4">
            <el-statistic title="承运商" :value="currentOrder.carrier || '待分配'" />
          </el-col>
          <el-col :span="4">
            <el-statistic title="运单号" :value="currentOrder.waybillNo || '待生成'" />
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 扫码装车区域 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="scan-loading-card">
          <div class="card-header">
            <h4>扫码装车</h4>
            <el-switch 
              v-model="quickScan" 
              active-text="快速扫描"
              inactive-text="逐个确认"
            />
          </div>
          
          <div class="scan-area">
            <el-form :inline="true">
              <el-form-item label="扫描包装：">
                <el-input 
                  v-model="scanCode"
                  placeholder="请扫描包装条码"
                  @keyup.enter="handleScanPackage"
                  ref="scanInput"
                  style="width: 300px;"
                  clearable
                >
                  <template #append>
                    <el-button @click="handleScanPackage" :icon="Search">扫描</el-button>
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

            <div class="loading-progress" v-if="currentOrder">
              <el-progress 
                :percentage="loadingProgress" 
                :status="loadingProgress === 100 ? 'success' : ''"
                :stroke-width="20"
              >
                <template #default="{ percentage }">
                  <span class="percentage-value">{{ percentage }}%</span>
                </template>
              </el-progress>
              <p class="progress-text">已装车 {{ loadedPackages }}/{{ totalPackages }} 件</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="waybill-card">
          <div class="card-header">
            <h4>运单管理</h4>
            <el-button type="primary" @click="handleGenerateWaybill" :disabled="!currentOrder">
              生成运单
            </el-button>
          </div>
          
          <div class="waybill-area">
            <el-form :model="waybillForm" label-width="100px">
              <el-form-item label="承运商">
                <el-select v-model="waybillForm.carrier" placeholder="请选择承运商" style="width: 100%">
                  <el-option label="顺丰速运" value="SF" />
                  <el-option label="中通快递" value="ZTO" />
                  <el-option label="圆通速递" value="YTO" />
                  <el-option label="申通快递" value="STO" />
                  <el-option label="韵达速递" value="YD" />
                  <el-option label="德邦物流" value="DBL" />
                </el-select>
              </el-form-item>
              
              <el-form-item label="运单号">
                <el-input v-model="waybillForm.waybillNo" placeholder="自动生成或手工录入" />
              </el-form-item>
              
              <el-form-item label="运费">
                <el-input-number 
                  v-model="waybillForm.freight" 
                  :precision="2"
                  :min="0"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-form-item>
              
              <el-form-item label="预计送达">
                <el-date-picker
                  v-model="waybillForm.estimatedDate"
                  type="datetime"
                  placeholder="选择预计送达时间"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  style="width: 100%"
                />
              </el-form-item>
            </el-form>

            <div class="waybill-actions" v-if="waybillForm.waybillNo">
              <el-button type="success" @click="handlePrintWaybill" :icon="Printer">
                打印运单
              </el-button>
              <el-button @click="handleTrackWaybill" :icon="View">
                物流跟踪
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 包装明细列表 -->
    <el-card v-if="currentOrder" class="package-details-card">
      <div class="card-header">
        <h4>包装明细</h4>
        <div class="header-actions">
          <el-button @click="showLoadedOnly" :type="showLoaded ? 'primary' : 'default'">
            {{ showLoaded ? '显示全部' : '仅显示已装车' }}
          </el-button>
          <el-button type="warning" @click="handlePrintLabels" :icon="Printer">
            批量打印标签
          </el-button>
        </div>
      </div>

      <el-table 
        :data="filteredPackageDetails" 
        border 
        stripe
        :row-class-name="getRowClassName"
        @row-click="handlePackageClick"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        
        <el-table-column prop="packageId" label="包装编号" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.packageId }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="type" label="包装类型" width="100" />
        <el-table-column prop="dimensions" label="尺寸(cm)" width="120" />
        
        <el-table-column prop="weight" label="重量(kg)" width="100" align="right">
          <template #default="{ row }">
            {{ row.weight.toFixed(2) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="itemCount" label="物料数" width="80" align="center" />
        
        <el-table-column prop="volume" label="体积(cm³)" width="120" align="right">
          <template #default="{ row }">
            {{ (row.length * row.width * row.height).toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column label="装车状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getLoadingStatusType(row.loaded)" size="small">
              {{ row.loaded ? '已装车' : '待装车' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="loadTime" label="装车时间" width="160" />
        
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="success" 
              link 
              @click="handleManualLoad(row)"
              :disabled="row.loaded"
            >
              手动装车
            </el-button>
            <el-button 
              type="info" 
              link 
              @click="handleViewPackage(row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 发货记录 -->
    <el-card v-if="currentOrder" class="shipping-record-card">
      <div class="card-header">
        <h4>发货记录</h4>
        <el-button @click="handleExportRecord" :icon="Download">
          导出记录
        </el-button>
      </div>

      <el-timeline>
        <el-timeline-item
          v-for="(record, index) in shippingRecords"
          :key="index"
          :timestamp="record.timestamp"
          :type="getRecordType(record.type)"
          placement="top"
        >
          <div class="record-content">
            <div class="record-title">{{ record.title }}</div>
            <div class="record-description">{{ record.description }}</div>
            <div class="record-operator" v-if="record.operator">
              操作人：{{ record.operator }}
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <!-- 选择出库单对话框 -->
    <el-dialog v-model="selectOrderDialogVisible" title="选择发货出库单" width="800px">
      <el-table :data="availableOrders" @row-click="handleSelectOrder">
        <el-table-column prop="orderNo" label="出库单号" />
        <el-table-column prop="customerName" label="客户名称" />
        <el-table-column prop="totalPackages" label="包装件数" />
        <el-table-column prop="totalWeight" label="总重量(kg)" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 包装详情对话框 -->
    <el-dialog v-model="packageDetailDialogVisible" title="包装详情" width="600px">
      <div v-if="currentPackage">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="包装编号">{{ currentPackage.packageId }}</el-descriptions-item>
          <el-descriptions-item label="包装类型">{{ currentPackage.type }}</el-descriptions-item>
          <el-descriptions-item label="尺寸">{{ currentPackage.dimensions }}</el-descriptions-item>
          <el-descriptions-item label="重量">{{ currentPackage.weight }}kg</el-descriptions-item>
          <el-descriptions-item label="物料数量">{{ currentPackage.itemCount }}件</el-descriptions-item>
          <el-descriptions-item label="装车状态">
            <el-tag :type="getLoadingStatusType(currentPackage.loaded)">
              {{ currentPackage.loaded ? '已装车' : '待装车' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-top: 20px;">包装物料明细</h4>
        <el-table :data="currentPackage.materials" border size="small">
          <el-table-column prop="materialCode" label="物料编码" />
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="quantity" label="数量" />
          <el-table-column prop="batchNo" label="批次号" />
        </el-table>
      </div>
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
  Printer,
  View,
  Download
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const currentDock = ref('DOCK-A01')
const scanCode = ref('')
const scanInput = ref()
const quickScan = ref(true)
const showLoaded = ref(false)

const selectOrderDialogVisible = ref(false)
const packageDetailDialogVisible = ref(false)

// 当前处理的出库单和包装
const currentOrder = ref<any>(null)
const currentPackage = ref<any>(null)
const lastScanResult = ref<any>(null)

// 运单表单
const waybillForm = reactive({
  carrier: '',
  waybillNo: '',
  freight: 0,
  estimatedDate: ''
})

// 可用的出库单
const availableOrders = ref([
  {
    id: '1',
    orderNo: 'CK202401180001',
    customerName: '北京科技有限公司',
    totalPackages: 3,
    totalWeight: 25.8,
    status: 'reviewed'
  },
  {
    id: '2',
    orderNo: 'CK202401180002',
    customerName: '上海贸易有限公司',
    totalPackages: 2,
    totalWeight: 18.5,
    status: 'reviewed'
  }
])

// 包装明细
const packageDetails = ref([
  {
    packageId: 'PKG001',
    type: '纸箱',
    dimensions: '40x30x20',
    length: 40,
    width: 30,
    height: 20,
    weight: 8.5,
    itemCount: 5,
    loaded: true,
    loadTime: '2024-01-18 14:30:00',
    materials: [
      { materialCode: 'MAT001', materialName: '电子元件A', quantity: 3, batchNo: 'BATCH001' },
      { materialCode: 'MAT002', materialName: '电子元件B', quantity: 2, batchNo: 'BATCH002' }
    ]
  },
  {
    packageId: 'PKG002',
    type: '纸箱',
    dimensions: '35x25x15',
    length: 35,
    width: 25,
    height: 15,
    weight: 5.3,
    itemCount: 3,
    loaded: true,
    loadTime: '2024-01-18 14:32:00',
    materials: [
      { materialCode: 'MAT003', materialName: '包装材料C', quantity: 3, batchNo: 'BATCH003' }
    ]
  },
  {
    packageId: 'PKG003',
    type: '泡沫箱',
    dimensions: '50x40x30',
    length: 50,
    width: 40,
    height: 30,
    weight: 12.0,
    itemCount: 8,
    loaded: false,
    loadTime: '',
    materials: [
      { materialCode: 'MAT004', materialName: '精密仪器D', quantity: 2, batchNo: 'BATCH004' },
      { materialCode: 'MAT005', materialName: '配套工具E', quantity: 6, batchNo: 'BATCH005' }
    ]
  }
])

// 发货记录
const shippingRecords = ref([
  {
    timestamp: '2024-01-18 14:25:00',
    type: 'info',
    title: '开始发货作业',
    description: '出库单CK202401180001开始发货确认',
    operator: '张三'
  },
  {
    timestamp: '2024-01-18 14:30:00',
    type: 'success',
    title: '包装PKG001装车完成',
    description: '扫码确认，包装重量8.5kg',
    operator: '张三'
  },
  {
    timestamp: '2024-01-18 14:32:00',
    type: 'success',
    title: '包装PKG002装车完成',
    description: '扫码确认，包装重量5.3kg',
    operator: '张三'
  },
  {
    timestamp: '2024-01-18 14:35:00',
    type: 'warning',
    title: '生成运单号',
    description: '承运商：顺丰速运，运单号：SF1234567890',
    operator: '系统'
  }
])

// 计算属性
const filteredPackageDetails = computed(() => {
  if (showLoaded.value) {
    return packageDetails.value.filter(pkg => pkg.loaded)
  }
  return packageDetails.value
})

const totalPackages = computed(() => packageDetails.value.length)

const totalWeight = computed(() => {
  return packageDetails.value.reduce((total, pkg) => total + pkg.weight, 0).toFixed(2)
})

const loadedPackages = computed(() => {
  return packageDetails.value.filter(pkg => pkg.loaded).length
})

const loadingProgress = computed(() => {
  return totalPackages.value ? Math.round((loadedPackages.value / totalPackages.value) * 100) : 0
})

// 方法
const handleSelectOrder = (order: any) => {
  currentOrder.value = order
  waybillForm.carrier = ''
  waybillForm.waybillNo = ''
  waybillForm.freight = 0
  waybillForm.estimatedDate = ''
  
  selectOrderDialogVisible.value = false
  ElMessage.success(`已选择出库单：${order.orderNo}`)
  
  // 聚焦扫码输入框
  nextTick(() => {
    scanInput.value?.focus()
  })
}

const handleScanPackage = () => {
  if (!scanCode.value.trim()) {
    ElMessage.warning('请输入包装条码')
    return
  }

  if (!currentOrder.value) {
    ElMessage.warning('请先选择出库单')
    return
  }

  // 查找对应的包装
  const packageItem = packageDetails.value.find(pkg => pkg.packageId === scanCode.value)

  if (packageItem) {
    if (packageItem.loaded) {
      lastScanResult.value = {
        type: 'warning',
        message: `包装 ${packageItem.packageId} 已装车`
      }
    } else {
      // 装车确认
      packageItem.loaded = true
      packageItem.loadTime = new Date().toLocaleString()
      
      // 添加发货记录
      shippingRecords.value.push({
        timestamp: new Date().toLocaleString(),
        type: 'success',
        title: `包装${packageItem.packageId}装车完成`,
        description: `扫码确认，包装重量${packageItem.weight}kg`,
        operator: '当前用户'
      })

      lastScanResult.value = {
        type: 'success',
        message: `包装 ${packageItem.packageId} 装车成功`
      }

      ElMessage.success('装车确认成功')
    }
  } else {
    lastScanResult.value = {
      type: 'error',
      message: '未找到匹配的包装'
    }
  }

  if (quickScan.value) {
    scanCode.value = ''
  }
}

const handleManualLoad = (pkg: any) => {
  ElMessageBox.confirm(`确定要手动装车包装 ${pkg.packageId} 吗？`, '装车确认').then(() => {
    pkg.loaded = true
    pkg.loadTime = new Date().toLocaleString()
    
    // 添加发货记录
    shippingRecords.value.push({
      timestamp: new Date().toLocaleString(),
      type: 'success',
      title: `包装${pkg.packageId}装车完成`,
      description: `手动确认，包装重量${pkg.weight}kg`,
      operator: '当前用户'
    })

    ElMessage.success('手动装车完成')
  })
}

const handleGenerateWaybill = () => {
  if (!waybillForm.carrier) {
    ElMessage.warning('请先选择承运商')
    return
  }

  // 生成运单号（模拟）
  const carrierPrefix = waybillForm.carrier
  const timestamp = Date.now()
  waybillForm.waybillNo = `${carrierPrefix}${timestamp.toString().slice(-10)}`
  
  // 设置预计送达时间（3天后）
  const estimatedDate = new Date()
  estimatedDate.setDate(estimatedDate.getDate() + 3)
  waybillForm.estimatedDate = estimatedDate.toLocaleString()
  
  // 模拟运费计算
  waybillForm.freight = +(parseFloat(totalWeight.value) * 2.5).toFixed(2)

  // 添加记录
  shippingRecords.value.push({
    timestamp: new Date().toLocaleString(),
    type: 'info',
    title: '生成运单号',
    description: `承运商：${getCarrierName(waybillForm.carrier)}，运单号：${waybillForm.waybillNo}`,
    operator: '系统'
  })

  ElMessage.success('运单生成成功')
}

const handlePrintWaybill = () => {
  ElMessage.success(`运单 ${waybillForm.waybillNo} 打印成功`)
}

const handleTrackWaybill = () => {
  ElMessage.info(`物流跟踪：${waybillForm.waybillNo}`)
}

const handleCompleteShipping = () => {
  if (!currentOrder.value) {
    ElMessage.warning('请先选择出库单')
    return
  }

  const unloadedCount = packageDetails.value.filter(pkg => !pkg.loaded).length
  
  if (unloadedCount > 0) {
    ElMessageBox.confirm(`还有${unloadedCount}件包装未装车，确定要完成发货吗？`, '发货确认').then(() => {
      completeShipping()
    })
  } else {
    if (!waybillForm.waybillNo) {
      ElMessageBox.confirm('未生成运单号，确定要完成发货吗？', '发货确认').then(() => {
        completeShipping()
      })
    } else {
      completeShipping()
    }
  }
}

const completeShipping = () => {
  // 添加完成记录
  shippingRecords.value.push({
    timestamp: new Date().toLocaleString(),
    type: 'success',
    title: '发货完成',
    description: `出库单${currentOrder.value.orderNo}发货确认完成，库存已更新`,
    operator: '当前用户'
  })

  ElMessage.success('发货确认完成，库存已更新')
  
  // 可以跳转到其他页面或重置状态
  setTimeout(() => {
    router.push('/outbound/list')
  }, 1500)
}

const showLoadedOnly = () => {
  showLoaded.value = !showLoaded.value
}

const handlePrintLabels = () => {
  ElMessage.success('批量标签打印完成')
}

const handlePackageClick = (pkg: any) => {
  currentPackage.value = pkg
  packageDetailDialogVisible.value = true
}

const handleViewPackage = (pkg: any) => {
  currentPackage.value = pkg
  packageDetailDialogVisible.value = true
}

const handleExportRecord = () => {
  ElMessage.success('发货记录导出成功')
}

// 辅助方法
const getRowClassName = ({ row }: any) => {
  return row.loaded ? 'loaded-row' : ''
}

const getLoadingStatusType = (loaded: boolean) => {
  return loaded ? 'success' : 'warning'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    reviewed: 'success',
    shipping: 'warning',
    shipped: 'success'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    reviewed: '已复核',
    shipping: '发货中',
    shipped: '已发货'
  }
  return nameMap[status] || status
}

const getRecordType = (type: string) => {
  const typeMap: Record<string, string> = {
    info: 'primary',
    success: 'success',
    warning: 'warning',
    error: 'danger'
  }
  return typeMap[type] || 'primary'
}

const getCarrierName = (code: string) => {
  const nameMap: Record<string, string> = {
    SF: '顺丰速运',
    ZTO: '中通快递',
    YTO: '圆通速递',
    STO: '申通快递',
    YD: '韵达速递',
    DBL: '德邦物流'
  }
  return nameMap[code] || code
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

.shipping-confirmation-container {
  padding: $spacing-lg;
  
  .shipping-dock-card {
    margin-bottom: $spacing-lg;
    
    .dock-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      .dock-info {
        display: flex;
        align-items: center;
        gap: $spacing-md;
        
        h3 {
          margin: 0;
          color: $text-primary;
        }
      }
      
      .dock-actions {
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
  
  .scan-loading-card,
  .waybill-card {
    height: 400px;
    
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
    .waybill-area {
      padding: $spacing-md;
      background-color: $bg-color;
      border-radius: $border-radius-base;
      
      .scan-result {
        margin: $spacing-md 0;
      }
      
      .loading-progress {
        margin-top: $spacing-lg;
        text-align: center;
        
        .percentage-value {
          font-weight: bold;
          color: $primary-color;
        }
        
        .progress-text {
          margin-top: $spacing-sm;
          color: $text-secondary;
          font-size: $font-size-sm;
        }
      }
      
      .waybill-actions {
        margin-top: $spacing-lg;
        display: flex;
        gap: $spacing-sm;
      }
    }
  }
  
  .package-details-card {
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
    
    :deep(.loaded-row) {
      background-color: #f0f9ff;
    }
  }
  
  .shipping-record-card {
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
    
    .record-content {
      .record-title {
        font-weight: 500;
        color: $text-primary;
        margin-bottom: $spacing-xs;
      }
      
      .record-description {
        color: $text-secondary;
        margin-bottom: $spacing-xs;
      }
      
      .record-operator {
        color: $text-disabled;
        font-size: $font-size-sm; 
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .shipping-confirmation-container {
    padding: $spacing-md;
    
    .dock-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .scan-loading-card,
    .waybill-card {
      height: auto;
      margin-bottom: $spacing-md;
    }
  }
}
</style>