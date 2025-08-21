<template>
  <div class="outbound-create-container">
    <!-- 顶部步骤条 -->
    <el-card class="steps-card">
      <el-steps :active="activeStep" align-center>
        <el-step title="基本信息" description="填写出库基本信息" />
        <el-step title="选择物料" description="添加出库物料明细" />
        <el-step title="库存分配" description="分配批次和库位" />
        <el-step title="确认提交" description="检查并提交出库单" />
      </el-steps>
    </el-card>

    <!-- 表单内容 -->
    <el-card class="form-card">
      <!-- 步骤1：基本信息 -->
      <div v-show="activeStep === 0">
        <h3>基本信息</h3>
        <el-form ref="basicFormRef" :model="outboundForm" :rules="basicRules" label-width="120px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="出库类型" prop="type">
                <el-select v-model="outboundForm.type" placeholder="请选择出库类型" @change="handleTypeChange">
                  <el-option label="销售出库" value="sales" />
                  <el-option label="调拨出库" value="transfer" />
                  <el-option label="生产领料" value="production" />
                  <el-option label="退货出库" value="return" />
                  <el-option label="报废出库" value="scrap" />
                  <el-option label="其他出库" value="other" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="出库单号" prop="orderNo">
                <el-input v-model="outboundForm.orderNo" placeholder="系统自动生成" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="客户名称" prop="customerId" v-if="outboundForm.type === 'sales'">
                <el-select
                  v-model="outboundForm.customerId"
                  placeholder="请选择客户"
                  filterable
                  remote
                  :remote-method="searchCustomer"
                  :loading="customerLoading"
                >
                  <el-option
                    v-for="customer in customerList"
                    :key="customer.id"
                    :label="customer.name"
                    :value="customer.id"
                  >
                    <span style="float: left">{{ customer.name }}</span>
                    <span style="float: right; color: #8492a6; font-size: 13px">{{ customer.code }}</span>
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="目标仓库" prop="targetWarehouse" v-else-if="outboundForm.type === 'transfer'">
                <el-select v-model="outboundForm.targetWarehouse" placeholder="请选择目标仓库">
                  <el-option label="华北仓库" value="north" />
                  <el-option label="华东仓库" value="east" />
                  <el-option label="华南仓库" value="south" />
                  <el-option label="华西仓库" value="west" />
                </el-select>
              </el-form-item>
              <el-form-item label="生产订单" prop="productionOrder" v-else-if="outboundForm.type === 'production'">
                <el-input v-model="outboundForm.productionOrder" placeholder="请输入生产订单号" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="出库日期" prop="outboundDate">
                <el-date-picker
                  v-model="outboundForm.outboundDate"
                  type="date"
                  placeholder="请选择出库日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="优先级" prop="priority">
                <el-radio-group v-model="outboundForm.priority">
                  <el-radio label="normal">普通</el-radio>
                  <el-radio label="urgent">紧急</el-radio>
                  <el-radio label="veryUrgent">特急</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="收货地址" prop="deliveryAddress" v-if="outboundForm.type === 'sales'">
                <el-input v-model="outboundForm.deliveryAddress" placeholder="请输入收货地址" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="outboundForm.remark"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入备注信息"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <!-- 步骤2：选择物料 -->
      <div v-show="activeStep === 1">
        <h3>选择物料</h3>
        <div class="material-toolbar">
          <el-button type="primary" :icon="Plus" @click="showMaterialDialog">添加物料</el-button>
          <el-button :icon="Upload" @click="importMaterials">导入物料</el-button>
          <el-button :icon="Delete" @click="clearMaterials" :disabled="!selectedMaterials.length">
            清空选择
          </el-button>
        </div>

        <el-table
          :data="outboundForm.materials"
          border
          stripe
          @selection-change="handleMaterialSelectionChange"
          class="material-table"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" width="150" />
          <el-table-column prop="specification" label="规格型号" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="availableQty" label="可用库存" width="100">
            <template #default="{ row }">
              <el-tag :type="row.availableQty > row.requestQty ? 'success' : 'danger'">
                {{ row.availableQty }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="requestQty" label="申请数量" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.requestQty"
                :min="1"
                :max="row.availableQty"
                size="small"
                @change="validateQuantity(row)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="allocatedQty" label="已分配数量" width="100">
            <template #default="{ row }">
              <el-tag type="info">{{ row.allocatedQty || 0 }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row, $index }">
              <el-button type="primary" link @click="allocateBatch(row)">分配批次</el-button>
              <el-button type="danger" link @click="removeMaterial($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 步骤3：库存分配 -->
      <div v-show="activeStep === 2">
        <h3>库存分配</h3>
        <el-tabs v-model="activeAllocationTab">
          <el-tab-pane
            v-for="(material, index) in outboundForm.materials"
            :key="index"
            :label="material.materialName"
            :name="String(index)"
          >
            <div class="allocation-info">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="物料编码">{{ material.materialCode }}</el-descriptions-item>
                <el-descriptions-item label="申请数量">{{ material.requestQty }}</el-descriptions-item>
                <el-descriptions-item label="已分配数量">
                  <el-tag :type="material.allocatedQty === material.requestQty ? 'success' : 'warning'">
                    {{ material.allocatedQty || 0 }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
            </div>

            <div class="batch-allocation">
              <el-table :data="material.batchAllocations || []" border stripe>
                <el-table-column prop="batchNo" label="批次号" width="150" />
                <el-table-column prop="locationCode" label="库位编码" width="120" />
                <el-table-column prop="availableQty" label="可用数量" width="100" />
                <el-table-column prop="allocateQty" label="分配数量" width="150">
                  <template #default="{ row }">
                    <el-input-number
                      v-model="row.allocateQty"
                      :min="0"
                      :max="row.availableQty"
                      size="small"
                      @change="updateAllocation(material)"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="productDate" label="生产日期" width="120" />
                <el-table-column prop="expiryDate" label="有效期至" width="120" />
                <el-table-column label="操作" width="100">
                  <template #default="{ $index }">
                    <el-button type="danger" link @click="removeBatchAllocation(material, $index)">
                      移除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="allocation-actions">
                <el-button type="primary" @click="autoAllocate(material)">自动分配</el-button>
                <el-button @click="manualAllocate(material)">手动选择</el-button>
                <el-button @click="clearAllocation(material)">清空分配</el-button>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 步骤4：确认提交 -->
      <div v-show="activeStep === 3">
        <h3>确认信息</h3>
        <el-descriptions :column="2" border class="summary-info">
          <el-descriptions-item label="出库单号">{{ outboundForm.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="出库类型">
            {{ getTypeName(outboundForm.type) }}
          </el-descriptions-item>
          <el-descriptions-item label="客户名称" v-if="outboundForm.type === 'sales'">
            {{ getCustomerName(outboundForm.customerId) }}
          </el-descriptions-item>
          <el-descriptions-item label="出库日期">{{ outboundForm.outboundDate }}</el-descriptions-item>
          <el-descriptions-item label="物料种类">{{ outboundForm.materials.length }}</el-descriptions-item>
          <el-descriptions-item label="总数量">{{ getTotalQuantity() }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityType(outboundForm.priority)">
              {{ getPriorityName(outboundForm.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">
            {{ outboundForm.remark || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <h4>物料明细</h4>
        <el-table :data="outboundForm.materials" border stripe>
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="specification" label="规格型号" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="requestQty" label="申请数量" width="100" />
          <el-table-column prop="allocatedQty" label="分配数量" width="100">
            <template #default="{ row }">
              <el-tag :type="row.allocatedQty === row.requestQty ? 'success' : 'danger'">
                {{ row.allocatedQty || 0 }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 底部按钮 -->
      <div class="form-actions">
        <el-button @click="prevStep" v-if="activeStep > 0">上一步</el-button>
        <el-button type="primary" @click="nextStep" v-if="activeStep < 3">下一步</el-button>
        <el-button type="success" @click="submitOutbound" v-if="activeStep === 3" :loading="submitting">
          提交出库单
        </el-button>
        <el-button @click="saveDraft">保存草稿</el-button>
        <el-button @click="cancelCreate">取消</el-button>
      </div>
    </el-card>

    <!-- 物料选择对话框 -->
    <el-dialog v-model="materialDialogVisible" title="选择物料" width="800px">
      <el-form :inline="true" class="search-form">
        <el-form-item label="物料编码">
          <el-input v-model="materialSearch.code" placeholder="请输入物料编码" />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="materialSearch.name" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchMaterials">搜索</el-button>
          <el-button @click="resetMaterialSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="availableMaterials"
        @selection-change="handleDialogSelectionChange"
        border
        stripe
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="code" label="物料编码" width="120" />
        <el-table-column prop="name" label="物料名称" />
        <el-table-column prop="specification" label="规格型号" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="availableQty" label="可用库存" width="100">
          <template #default="{ row }">
            <el-tag :type="row.availableQty > 0 ? 'success' : 'danger'">
              {{ row.availableQty }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="materialDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmMaterialSelection">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Upload, Delete } from '@element-plus/icons-vue'

const router = useRouter()

// 数据定义
interface Material {
  materialCode: string
  materialName: string
  specification: string
  unit: string
  availableQty: number
  requestQty: number
  allocatedQty: number
  batchAllocations?: BatchAllocation[]
}

interface BatchAllocation {
  batchNo: string
  locationCode: string
  availableQty: number
  allocateQty: number
  productDate: string
  expiryDate: string
}

// 响应式数据
const activeStep = ref(0)
const activeAllocationTab = ref('0')
const submitting = ref(false)
const materialDialogVisible = ref(false)
const customerLoading = ref(false)

const basicFormRef = ref<FormInstance>()
const outboundForm = reactive({
  type: 'sales',
  orderNo: 'CK202401180001',
  customerId: '',
  targetWarehouse: '',
  productionOrder: '',
  outboundDate: new Date().toISOString().split('T')[0],
  priority: 'normal',
  deliveryAddress: '',
  remark: '',
  materials: [] as Material[]
})

const customerList = ref([
  { id: '1', code: 'CUS001', name: '北京科技有限公司' },
  { id: '2', code: 'CUS002', name: '上海贸易有限公司' },
  { id: '3', code: 'CUS003', name: '深圳电子科技公司' }
])

const selectedMaterials = ref<Material[]>([])
const dialogSelectedMaterials = ref<any[]>([])

const materialSearch = reactive({
  code: '',
  name: ''
})

const availableMaterials = ref([
  {
    code: 'MAT001',
    name: '电子元件A',
    specification: 'EC-001',
    unit: '个',
    availableQty: 1000
  },
  {
    code: 'MAT002',
    name: '电子元件B',
    specification: 'EC-002',
    unit: '个',
    availableQty: 500
  },
  {
    code: 'MAT003',
    name: '包装材料',
    specification: 'PK-001',
    unit: '箱',
    availableQty: 200
  }
])

// 表单验证规则
const basicRules: FormRules = {
  type: [{ required: true, message: '请选择出库类型', trigger: 'change' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  outboundDate: [{ required: true, message: '请选择出库日期', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }]
}

// 方法
const handleTypeChange = (value: string) => {
  // 根据出库类型重置相关字段
  if (value !== 'sales') {
    outboundForm.customerId = ''
    outboundForm.deliveryAddress = ''
  }
  if (value !== 'transfer') {
    outboundForm.targetWarehouse = ''
  }
  if (value !== 'production') {
    outboundForm.productionOrder = ''
  }
}

const searchCustomer = (query: string) => {
  // 模拟搜索客户
  customerLoading.value = true
  setTimeout(() => {
    customerLoading.value = false
  }, 500)
}

const prevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const nextStep = async () => {
  if (activeStep.value === 0) {
    // 验证基本信息
    if (!basicFormRef.value) return
    try {
      await basicFormRef.value.validate()
      activeStep.value++
    } catch (error) {
      ElMessage.warning('请完善基本信息')
    }
  } else if (activeStep.value === 1) {
    // 验证物料信息
    if (outboundForm.materials.length === 0) {
      ElMessage.warning('请至少添加一个物料')
      return
    }
    activeStep.value++
  } else if (activeStep.value === 2) {
    // 验证库存分配
    const allAllocated = outboundForm.materials.every(m => m.allocatedQty === m.requestQty)
    if (!allAllocated) {
      ElMessage.warning('请完成所有物料的库存分配')
      return
    }
    activeStep.value++
  }
}

const showMaterialDialog = () => {
  materialDialogVisible.value = true
}

const importMaterials = () => {
  ElMessage.info('导入功能开发中...')
}

const clearMaterials = () => {
  ElMessageBox.confirm('确定要清空所有已选物料吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    outboundForm.materials = []
    ElMessage.success('已清空物料')
  })
}

const handleMaterialSelectionChange = (selection: Material[]) => {
  selectedMaterials.value = selection
}

const handleDialogSelectionChange = (selection: any[]) => {
  dialogSelectedMaterials.value = selection
}

const confirmMaterialSelection = () => {
  dialogSelectedMaterials.value.forEach(item => {
    if (!outboundForm.materials.find(m => m.materialCode === item.code)) {
      outboundForm.materials.push({
        materialCode: item.code,
        materialName: item.name,
        specification: item.specification,
        unit: item.unit,
        availableQty: item.availableQty,
        requestQty: 1,
        allocatedQty: 0,
        batchAllocations: []
      })
    }
  })
  materialDialogVisible.value = false
  ElMessage.success(`已添加${dialogSelectedMaterials.value.length}个物料`)
}

const removeMaterial = (index: number) => {
  outboundForm.materials.splice(index, 1)
}

const validateQuantity = (row: Material) => {
  if (row.requestQty > row.availableQty) {
    row.requestQty = row.availableQty
    ElMessage.warning('申请数量不能超过可用库存')
  }
}

const allocateBatch = (material: Material) => {
  // 初始化批次分配数据
  if (!material.batchAllocations) {
    material.batchAllocations = []
  }
  
  // 模拟添加批次分配
  material.batchAllocations.push({
    batchNo: `BATCH${Date.now()}`,
    locationCode: 'A01-01-01',
    availableQty: material.availableQty,
    allocateQty: Math.min(material.requestQty - material.allocatedQty, material.availableQty),
    productDate: '2024-01-01',
    expiryDate: '2025-01-01'
  })
  
  updateAllocation(material)
}

const updateAllocation = (material: Material) => {
  material.allocatedQty = material.batchAllocations?.reduce((sum, batch) => sum + batch.allocateQty, 0) || 0
}

const removeBatchAllocation = (material: Material, index: number) => {
  material.batchAllocations?.splice(index, 1)
  updateAllocation(material)
}

const autoAllocate = (material: Material) => {
  // 自动分配逻辑（FIFO）
  material.batchAllocations = []
  let remainingQty = material.requestQty
  
  // 模拟按批次自动分配
  const batches = [
    { batchNo: 'BATCH001', locationCode: 'A01-01-01', availableQty: 50, productDate: '2024-01-01', expiryDate: '2025-01-01' },
    { batchNo: 'BATCH002', locationCode: 'A01-01-02', availableQty: 100, productDate: '2024-01-05', expiryDate: '2025-01-05' }
  ]
  
  for (const batch of batches) {
    if (remainingQty <= 0) break
    
    const allocateQty = Math.min(remainingQty, batch.availableQty)
    material.batchAllocations.push({
      ...batch,
      allocateQty
    })
    remainingQty -= allocateQty
  }
  
  updateAllocation(material)
  ElMessage.success('自动分配完成')
}

const manualAllocate = (material: Material) => {
  ElMessage.info('手动选择批次功能开发中...')
}

const clearAllocation = (material: Material) => {
  material.batchAllocations = []
  material.allocatedQty = 0
  ElMessage.success('已清空分配')
}

const searchMaterials = () => {
  // 搜索物料逻辑
  ElMessage.success('搜索完成')
}

const resetMaterialSearch = () => {
  materialSearch.code = ''
  materialSearch.name = ''
}

const submitOutbound = async () => {
  submitting.value = true
  
  try {
    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    ElMessage.success('出库单创建成功')
    router.push('/outbound/list')
  } catch (error) {
    ElMessage.error('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

const saveDraft = () => {
  ElMessage.success('草稿保存成功')
}

const cancelCreate = () => {
  ElMessageBox.confirm('确定要取消创建出库单吗？未保存的数据将丢失。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    router.push('/outbound/list')
  })
}

// 辅助方法
const getTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    sales: '销售出库',
    transfer: '调拨出库',
    production: '生产领料',
    return: '退货出库',
    scrap: '报废出库',
    other: '其他出库'
  }
  return typeMap[type] || type
}

const getCustomerName = (id: string) => {
  return customerList.value.find(c => c.id === id)?.name || ''
}

const getTotalQuantity = () => {
  return outboundForm.materials.reduce((sum, m) => sum + m.requestQty, 0)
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

// 生命周期
onMounted(() => {
  // 生成出库单号
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  outboundForm.orderNo = `CK${dateStr}${random}`
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.outbound-create-container {
  padding: $spacing-lg;
  
  .steps-card {
    margin-bottom: $spacing-lg;
  }
  
  .form-card {
    h3 {
      margin-bottom: $spacing-lg;
      font-size: 18px;
      font-weight: 500;
      color: $text-primary;
    }
    
    h4 {
      margin: $spacing-lg 0 $spacing-md;
      font-size: 16px;
      font-weight: 500;
      color: $text-primary;
    }
  }
  
  .material-toolbar {
    margin-bottom: $spacing-md;
    display: flex;
    gap: $spacing-sm;
  }
  
  .material-table {
    margin-bottom: $spacing-lg;
  }
  
  .allocation-info {
    margin-bottom: $spacing-lg;
  }
  
  .batch-allocation {
    .allocation-actions {
      margin-top: $spacing-md;
      display: flex;
      gap: $spacing-sm;
    }
  }
  
  .summary-info {
    margin-bottom: $spacing-lg;
  }
  
  .form-actions {
    margin-top: $spacing-xl;
    padding-top: $spacing-lg;
    border-top: 1px solid $border-color;
    display: flex;
    justify-content: center;
    gap: $spacing-md;
  }
  
  .search-form {
    margin-bottom: $spacing-md;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .outbound-create-container {
    padding: $spacing-md;
    
    .form-actions {
      flex-wrap: wrap;
    }
  }
}
</style>