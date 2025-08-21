<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">创建入库单</h2>
      <p class="description">创建新的入库单，支持采购入库、生产入库、调拨入库、退货入库</p>
    </div>
    
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
      <!-- 基本信息 -->
      <el-card class="form-section">
        <template #header>
          <span>基本信息</span>
        </template>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="入库类型" prop="type">
              <el-select
                v-model="form.type"
                placeholder="请选择入库类型"
                @change="handleTypeChange"
                class="w-full"
              >
                <el-option label="采购入库" value="purchase" />
                <el-option label="生产入库" value="production" />
                <el-option label="调拨入库" value="transfer" />
                <el-option label="退货入库" value="return" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="入库单号" prop="orderNo">
              <el-input v-model="form.orderNo" placeholder="系统自动生成" readonly />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="计划入库日期" prop="planDate">
              <el-date-picker
                v-model="form.planDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                class="w-full"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="目标仓库" prop="warehouseId">
              <el-select
                v-model="form.warehouseId"
                placeholder="请选择仓库"
                @change="handleWarehouseChange"
                class="w-full"
              >
                <el-option
                  v-for="warehouse in warehouseList"
                  :key="warehouse.id"
                  :label="warehouse.name"
                  :value="warehouse.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="目标库区" prop="areaId">
              <el-select
                v-model="form.areaId"
                placeholder="请选择库区"
                :disabled="!form.warehouseId"
                class="w-full"
              >
                <el-option
                  v-for="area in areaList"
                  :key="area.id"
                  :label="area.name"
                  :value="area.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="经办人" prop="operator">
              <el-input v-model="form.operator" placeholder="请输入经办人" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 采购入库特有字段 -->
        <el-row v-if="form.type === 'purchase'" :gutter="20">
          <el-col :span="8">
            <el-form-item label="供应商" prop="supplierId">
              <el-select
                v-model="form.supplierId"
                placeholder="请选择供应商"
                filterable
                class="w-full"
              >
                <el-option
                  v-for="supplier in supplierList"
                  :key="supplier.id"
                  :label="supplier.name"
                  :value="supplier.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="采购订单号" prop="purchaseOrderNo">
              <el-input v-model="form.purchaseOrderNo" placeholder="请输入采购订单号" />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="发票号码" prop="invoiceNo">
              <el-input v-model="form.invoiceNo" placeholder="请输入发票号码" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 生产入库特有字段 -->
        <el-row v-if="form.type === 'production'" :gutter="20">
          <el-col :span="8">
            <el-form-item label="生产订单号" prop="productionOrderNo">
              <el-input v-model="form.productionOrderNo" placeholder="请输入生产订单号" />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="生产线" prop="productionLine">
              <el-select v-model="form.productionLine" placeholder="请选择生产线" class="w-full">
                <el-option label="生产线A" value="A" />
                <el-option label="生产线B" value="B" />
                <el-option label="生产线C" value="C" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="生产批次" prop="productionBatch">
              <el-input v-model="form.productionBatch" placeholder="请输入生产批次" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 调拨入库特有字段 -->
        <el-row v-if="form.type === 'transfer'" :gutter="20">
          <el-col :span="8">
            <el-form-item label="调拨单号" prop="transferOrderNo">
              <el-input v-model="form.transferOrderNo" placeholder="请输入调拨单号" />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="调出仓库" prop="fromWarehouse">
              <el-select v-model="form.fromWarehouse" placeholder="请选择调出仓库" class="w-full">
                <el-option
                  v-for="warehouse in warehouseList"
                  :key="warehouse.id"
                  :label="warehouse.name"
                  :value="warehouse.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 退货入库特有字段 -->
        <el-row v-if="form.type === 'return'" :gutter="20">
          <el-col :span="8">
            <el-form-item label="原出库单号" prop="originalOrderNo">
              <el-input v-model="form.originalOrderNo" placeholder="请输入原出库单号" />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="退货原因" prop="returnReason">
              <el-select v-model="form.returnReason" placeholder="请选择退货原因" class="w-full">
                <el-option label="质量问题" value="quality" />
                <el-option label="数量错误" value="quantity" />
                <el-option label="规格不符" value="specification" />
                <el-option label="其他原因" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input
                v-model="form.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入备注说明"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
      
      <!-- 物料明细 -->
      <el-card class="form-section">
        <template #header>
          <div class="section-header">
            <span>物料明细</span>
            <el-button type="primary" icon="Plus" @click="addMaterial">添加物料</el-button>
          </div>
        </template>
        
        <el-table :data="form.materials" border>
          <el-table-column type="index" label="序号" width="60" align="center" />
          
          <el-table-column label="物料编码" width="150">
            <template #default="{ row, $index }">
              <el-select
                v-model="row.materialCode"
                placeholder="选择物料"
                filterable
                @change="(value) => handleMaterialChange(value, $index)"
              >
                <el-option
                  v-for="material in materialList"
                  :key="material.code"
                  :label="`${material.code} - ${material.name}`"
                  :value="material.code"
                />
              </el-select>
            </template>
          </el-table-column>
          
          <el-table-column label="物料名称" prop="materialName" width="180" />
          
          <el-table-column label="规格型号" prop="specification" width="150" />
          
          <el-table-column label="单位" prop="unit" width="80" align="center" />
          
          <el-table-column label="计划数量" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.planQuantity"
                :min="0"
                :precision="2"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="单价" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.unitPrice"
                :min="0"
                :precision="2"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="金额" width="120">
            <template #default="{ row }">
              <span>{{ (row.planQuantity * row.unitPrice).toFixed(2) }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="批次号" width="150">
            <template #default="{ row }">
              <el-input v-model="row.batchNo" placeholder="批次号" size="small" />
            </template>
          </el-table-column>
          
          <el-table-column label="生产日期" width="130">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.productionDate"
                type="date"
                placeholder="生产日期"
                size="small"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="有效期" width="130">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.expiryDate"
                type="date"
                placeholder="有效期"
                size="small"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="备注" width="150">
            <template #default="{ row }">
              <el-input v-model="row.remark" placeholder="备注" size="small" />
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="80" fixed="right">
            <template #default="{ $index }">
              <el-button
                type="text"
                icon="Delete"
                @click="removeMaterial($index)"
                style="color: #f56c6c"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="table-summary">
          <div class="summary-item">
            <span>总数量：{{ totalQuantity }}</span>
          </div>
          <div class="summary-item">
            <span>总金额：¥{{ totalAmount.toFixed(2) }}</span>
          </div>
        </div>
      </el-card>
      
      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button @click="handleCancel">取消</el-button>
        <el-button @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          提交审核
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import dayjs from 'dayjs'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)

// 表单数据
const form = reactive({
  type: '',
  orderNo: '',
  planDate: dayjs().format('YYYY-MM-DD'),
  warehouseId: '',
  areaId: '',
  operator: '',
  supplierId: '',
  purchaseOrderNo: '',
  invoiceNo: '',
  productionOrderNo: '',
  productionLine: '',
  productionBatch: '',
  transferOrderNo: '',
  fromWarehouse: '',
  originalOrderNo: '',
  returnReason: '',
  remark: '',
  materials: [] as any[]
})

// 验证规则
const rules: FormRules = {
  type: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
  planDate: [{ required: true, message: '请选择计划入库日期', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择目标仓库', trigger: 'change' }],
  operator: [{ required: true, message: '请输入经办人', trigger: 'blur' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  productionOrderNo: [{ required: true, message: '请输入生产订单号', trigger: 'blur' }],
  transferOrderNo: [{ required: true, message: '请输入调拨单号', trigger: 'blur' }],
  originalOrderNo: [{ required: true, message: '请输入原出库单号', trigger: 'blur' }]
}

// 基础数据
const warehouseList = ref([
  { id: '1', name: '主仓库', code: 'WH001' },
  { id: '2', name: '原料仓', code: 'WH002' },
  { id: '3', name: '成品仓', code: 'WH003' },
  { id: '4', name: '备件仓', code: 'WH004' }
])

const areaList = ref([])

const supplierList = ref([
  { id: '1', name: '北京供应商A', code: 'SUP001' },
  { id: '2', name: '上海供应商B', code: 'SUP002' },
  { id: '3', name: '广州供应商C', code: 'SUP003' }
])

const materialList = ref([
  {
    code: 'MT001',
    name: '钢板A',
    specification: '1000*2000*5mm',
    unit: '张',
    price: 120.50
  },
  {
    code: 'MT002',
    name: '钢管B',
    specification: 'Φ50*3mm',
    unit: 'm',
    price: 85.30
  },
  {
    code: 'MT003',
    name: '螺栓C',
    specification: 'M12*40',
    unit: '个',
    price: 2.50
  }
])

// 计算属性
const totalQuantity = computed(() => {
  return form.materials.reduce((sum, item) => sum + (item.planQuantity || 0), 0)
})

const totalAmount = computed(() => {
  return form.materials.reduce((sum, item) => {
    return sum + ((item.planQuantity || 0) * (item.unitPrice || 0))
  }, 0)
})

// 生成入库单号
const generateOrderNo = () => {
  const typePrefix = {
    purchase: 'PUR',
    production: 'PRD',
    transfer: 'TRF',
    return: 'RET'
  }
  const prefix = typePrefix[form.type as keyof typeof typePrefix] || 'INB'
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}${date}${random}`
}

// 处理入库类型变化
const handleTypeChange = (value: string) => {
  form.orderNo = generateOrderNo()
  // 清空相关字段
  if (value !== 'purchase') {
    form.supplierId = ''
    form.purchaseOrderNo = ''
    form.invoiceNo = ''
  }
  if (value !== 'production') {
    form.productionOrderNo = ''
    form.productionLine = ''
    form.productionBatch = ''
  }
  if (value !== 'transfer') {
    form.transferOrderNo = ''
    form.fromWarehouse = ''
  }
  if (value !== 'return') {
    form.originalOrderNo = ''
    form.returnReason = ''
  }
}

// 处理仓库变化
const handleWarehouseChange = (value: string) => {
  form.areaId = ''
  // 模拟获取库区数据
  const areas = {
    '1': [
      { id: '1-1', name: 'A区', code: 'A001' },
      { id: '1-2', name: 'B区', code: 'B001' },
      { id: '1-3', name: 'C区', code: 'C001' }
    ],
    '2': [
      { id: '2-1', name: '原料A区', code: 'RA001' },
      { id: '2-2', name: '原料B区', code: 'RB001' }
    ]
  }
  areaList.value = areas[value as keyof typeof areas] || []
}

// 处理物料变化
const handleMaterialChange = (materialCode: string, index: number) => {
  const material = materialList.value.find(m => m.code === materialCode)
  if (material) {
    form.materials[index] = {
      ...form.materials[index],
      materialCode: material.code,
      materialName: material.name,
      specification: material.specification,
      unit: material.unit,
      unitPrice: material.price
    }
  }
}

// 添加物料
const addMaterial = () => {
  form.materials.push({
    materialCode: '',
    materialName: '',
    specification: '',
    unit: '',
    planQuantity: 0,
    unitPrice: 0,
    batchNo: '',
    productionDate: '',
    expiryDate: '',
    remark: ''
  })
}

// 删除物料
const removeMaterial = (index: number) => {
  form.materials.splice(index, 1)
}

// 保存草稿
const handleSaveDraft = async () => {
  try {
    // 模拟保存草稿API
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('草稿保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 提交审核
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    if (form.materials.length === 0) {
      ElMessage.warning('请至少添加一条物料明细')
      return
    }
    
    // 验证物料明细
    for (let i = 0; i < form.materials.length; i++) {
      const material = form.materials[i]
      if (!material.materialCode) {
        ElMessage.warning(`第${i + 1}行物料编码不能为空`)
        return
      }
      if (!material.planQuantity || material.planQuantity <= 0) {
        ElMessage.warning(`第${i + 1}行计划数量必须大于0`)
        return
      }
    }
    
    submitting.value = true
    
    // 模拟提交API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('入库单提交成功')
    router.push('/inbound/list')
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

// 取消
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '继续编辑',
    type: 'warning'
  }).then(() => {
    router.back()
  })
}

onMounted(() => {
  // 初始化时添加一条空的物料明细
  addMaterial()
})
</script>

<style scoped lang="scss">
.form-section {
  margin-bottom: $spacing-lg;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.w-full {
  width: 100%;
}

.table-summary {
  display: flex;
  justify-content: flex-end;
  gap: $spacing-lg;
  margin-top: $spacing-md;
  padding: $spacing-sm;
  background-color: $bg-color;
  border-radius: 4px;
  
  .summary-item {
    font-weight: 500;
    color: $text-primary;
  }
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: $spacing-md;
  margin-top: $spacing-xl;
  padding: $spacing-lg;
  background-color: $bg-white;
  border-top: 1px solid $border-lighter;
  position: sticky;
  bottom: 0;
  z-index: 10;
}

// 响应式设计
@media (max-width: 768px) {
  .form-actions {
    flex-direction: column;
    
    .el-button {
      width: 100%;
    }
  }
}
</style>