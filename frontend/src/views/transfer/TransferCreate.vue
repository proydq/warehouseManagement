<template>
  <div class="transfer-create">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">创建调拨单</h1>
        <p class="page-description">仓库间物料调拨申请</p>
      </div>
      <div class="header-actions">
        <el-button @click="handleReset">重置</el-button>
        <el-button @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          提交申请
        </el-button>
      </div>
    </div>

    <!-- 调拨单基本信息 -->
    <el-card title="基本信息" class="form-card">
      <el-form :model="transferForm" ref="transferFormRef" :rules="transferRules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="调拨单号" prop="transferNo">
              <el-input v-model="transferForm.transferNo" placeholder="系统自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="调拨类型" prop="transferType">
              <el-select v-model="transferForm.transferType" placeholder="请选择调拨类型" style="width: 100%">
                <el-option label="仓库间调拨" value="warehouse" />
                <el-option label="库区间调拨" value="area" />
                <el-option label="库位间调拨" value="location" />
                <el-option label="紧急调拨" value="emergency" />
                <el-option label="补货调拨" value="replenishment" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="transferForm.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option label="低" value="low" />
                <el-option label="中" value="medium" />
                <el-option label="高" value="high" />
                <el-option label="紧急" value="urgent" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调出仓库" prop="fromWarehouse">
              <el-select 
                v-model="transferForm.fromWarehouse" 
                placeholder="请选择调出仓库" 
                style="width: 100%"
                @change="handleFromWarehouseChange"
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
          <el-col :span="12">
            <el-form-item label="调入仓库" prop="toWarehouse">
              <el-select 
                v-model="transferForm.toWarehouse" 
                placeholder="请选择调入仓库" 
                style="width: 100%"
                @change="handleToWarehouseChange"
              >
                <el-option 
                  v-for="warehouse in warehouseList" 
                  :key="warehouse.id" 
                  :label="warehouse.name" 
                  :value="warehouse.id" 
                  :disabled="warehouse.id === transferForm.fromWarehouse"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调出库区" prop="fromArea">
              <el-select v-model="transferForm.fromArea" placeholder="请选择调出库区" style="width: 100%">
                <el-option 
                  v-for="area in fromAreaList" 
                  :key="area.id" 
                  :label="area.name" 
                  :value="area.id" 
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="调入库区" prop="toArea">
              <el-select v-model="transferForm.toArea" placeholder="请选择调入库区" style="width: 100%">
                <el-option 
                  v-for="area in toAreaList" 
                  :key="area.id" 
                  :label="area.name" 
                  :value="area.id" 
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="申请人" prop="applicant">
              <el-input v-model="transferForm.applicant" placeholder="申请人" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申请部门" prop="department">
              <el-input v-model="transferForm.department" placeholder="申请部门" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划调拨日期" prop="plannedDate">
              <el-date-picker
                v-model="transferForm.plannedDate"
                type="datetime"
                placeholder="选择计划调拨日期"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="调拨原因" prop="reason">
          <el-input
            v-model="transferForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请详细说明调拨原因"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 物料明细 -->
    <el-card title="物料明细" class="detail-card">
      <template #header>
        <div class="card-header">
          <span>物料明细</span>
          <div>
            <el-button @click="showMaterialDialog = true">
              <el-icon><Plus /></el-icon>
              添加物料
            </el-button>
            <el-button @click="handleBatchImport">
              <el-icon><Upload /></el-icon>
              批量导入
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计信息 -->
      <div class="summary-info">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="summary-item">
              <div class="label">总行数</div>
              <div class="value">{{ materialList.length }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="summary-item">
              <div class="label">总数量</div>
              <div class="value">{{ totalQuantity }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="summary-item">
              <div class="label">总价值</div>
              <div class="value">¥{{ totalValue.toLocaleString() }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="summary-item">
              <div class="label">可用库存</div>
              <div class="value" :class="{ 'insufficient': hasInsufficientStock }">
                {{ hasInsufficientStock ? '库存不足' : '库存充足' }}
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 物料列表 -->
      <el-table :data="materialList" style="width: 100%" border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        <el-table-column prop="availableQty" label="可用库存" width="100" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.availableQty < row.transferQty }">
              {{ row.availableQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="transferQty" label="调拨数量" width="120" align="right">
          <template #default="{ row, $index }">
            <el-input-number
              v-model="row.transferQty"
              :min="1"
              :max="row.availableQty"
              size="small"
              @change="handleQtyChange(row, $index)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="unitPrice" label="单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ (row.transferQty * row.unitPrice).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ $index }">
            <el-button
              link
              type="danger"
              @click="handleRemoveMaterial($index)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="materialList.length === 0" class="empty-data">
        <el-empty description="暂无物料数据，请添加物料" />
      </div>
    </el-card>

    <!-- 附件信息 -->
    <el-card title="附件信息" class="attachment-card">
      <el-upload
        v-model:file-list="fileList"
        :action="uploadAction"
        :before-upload="beforeUpload"
        :on-success="handleUploadSuccess"
        multiple
        drag
      >
        <el-icon class="el-icon--upload"><Upload /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持jpg/png/gif/pdf/doc/docx/xls/xlsx格式，单个文件不超过10MB
          </div>
        </template>
      </el-upload>
    </el-card>

    <!-- 添加物料对话框 -->
    <el-dialog
      v-model="showMaterialDialog"
      title="添加物料"
      width="1000px"
      :close-on-click-modal="false"
    >
      <!-- 物料搜索 -->
      <div class="material-search">
        <el-form :inline="true">
          <el-form-item label="物料编码">
            <el-input v-model="materialSearch.code" placeholder="请输入物料编码" />
          </el-form-item>
          <el-form-item label="物料名称">
            <el-input v-model="materialSearch.name" placeholder="请输入物料名称" />
          </el-form-item>
          <el-form-item label="仓库">
            <el-select v-model="materialSearch.warehouse" placeholder="请选择仓库">
              <el-option 
                v-for="warehouse in warehouseList" 
                :key="warehouse.id" 
                :label="warehouse.name" 
                :value="warehouse.id" 
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchMaterials">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 物料列表 -->
      <el-table 
        :data="availableMaterials" 
        @selection-change="handleSelectionChange"
        v-loading="searchLoading"
        max-height="400"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        <el-table-column prop="location" label="库位" width="100" />
        <el-table-column prop="availableQty" label="可用库存" width="100" align="right" />
        <el-table-column prop="unitPrice" label="单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showMaterialDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddMaterials">
            添加选中物料 ({{ selectedMaterials.length }})
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type UploadProps } from 'element-plus'
import { Plus, Upload, Delete } from '@element-plus/icons-vue'

const router = useRouter()
const transferFormRef = ref<FormInstance>()

// 响应式数据
const submitLoading = ref(false)
const searchLoading = ref(false)
const showMaterialDialog = ref(false)

// 调拨单表单
const transferForm = reactive({
  transferNo: 'TF' + Date.now(),
  transferType: '',
  priority: 'medium',
  fromWarehouse: '',
  toWarehouse: '',
  fromArea: '',
  toArea: '',
  applicant: '张三',
  department: '仓储部',
  plannedDate: null as any,
  reason: ''
})

// 表单验证规则
const transferRules = {
  transferType: [{ required: true, message: '请选择调拨类型', trigger: 'change' }],
  fromWarehouse: [{ required: true, message: '请选择调出仓库', trigger: 'change' }],
  toWarehouse: [{ required: true, message: '请选择调入仓库', trigger: 'change' }],
  plannedDate: [{ required: true, message: '请选择计划调拨日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入调拨原因', trigger: 'blur' }]
}

// 仓库列表
const warehouseList = ref([
  { id: '1', name: '主仓库', code: 'WH001' },
  { id: '2', name: '分拣仓', code: 'WH002' },
  { id: '3', name: '退货仓', code: 'WH003' },
  { id: '4', name: '冷库', code: 'WH004' }
])

// 库区列表
const fromAreaList = ref([])
const toAreaList = ref([])

// 物料明细列表
const materialList = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    specification: 'M8*20',
    unit: '个',
    batchNo: 'B20240115001',
    availableQty: 1000,
    transferQty: 50,
    unitPrice: 0.5,
    location: 'A-01-01'
  }
])

// 物料搜索
const materialSearch = reactive({
  code: '',
  name: '',
  warehouse: ''
})

// 可用物料列表
const availableMaterials = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    specification: 'M8*20',
    unit: '个',
    batchNo: 'B20240115001',
    availableQty: 1000,
    unitPrice: 0.5,
    location: 'A-01-01'
  },
  {
    id: '2',
    materialCode: 'MAT002',
    materialName: '不锈钢板 2*1000*2000',
    specification: '2*1000*2000',
    unit: '张',
    batchNo: 'B20240115002',
    availableQty: 50,
    unitPrice: 450,
    location: 'B-02-03'
  }
])

// 选中的物料
const selectedMaterials = ref([])

// 附件列表
const fileList = ref([])

// 上传配置
const uploadAction = '/api/upload'

// 计算属性
const totalQuantity = computed(() => {
  return materialList.value.reduce((total, item) => total + item.transferQty, 0)
})

const totalValue = computed(() => {
  return materialList.value.reduce((total, item) => total + (item.transferQty * item.unitPrice), 0)
})

const hasInsufficientStock = computed(() => {
  return materialList.value.some(item => item.availableQty < item.transferQty)
})

// 仓库变更处理
const handleFromWarehouseChange = (warehouseId: string) => {
  transferForm.fromArea = ''
  // 模拟获取库区数据
  fromAreaList.value = [
    { id: '1', name: 'A区' },
    { id: '2', name: 'B区' }
  ]
}

const handleToWarehouseChange = (warehouseId: string) => {
  transferForm.toArea = ''
  // 模拟获取库区数据
  toAreaList.value = [
    { id: '1', name: 'A区' },
    { id: '2', name: 'B区' }
  ]
}

// 数量变更处理
const handleQtyChange = (row: any, index: number) => {
  if (row.transferQty > row.availableQty) {
    ElMessage.warning('调拨数量不能超过可用库存')
    row.transferQty = row.availableQty
  }
}

// 删除物料
const handleRemoveMaterial = (index: number) => {
  materialList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

// 搜索物料
const searchMaterials = () => {
  searchLoading.value = true
  setTimeout(() => {
    searchLoading.value = false
  }, 500)
}

// 重置搜索
const resetSearch = () => {
  Object.assign(materialSearch, {
    code: '',
    name: '',
    warehouse: ''
  })
  searchMaterials()
}

// 物料选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedMaterials.value = selection
}

// 添加物料
const handleAddMaterials = () => {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请选择要添加的物料')
    return
  }

  selectedMaterials.value.forEach((material: any) => {
    const exists = materialList.value.find(item => 
      item.materialCode === material.materialCode && item.batchNo === material.batchNo
    )
    
    if (!exists) {
      materialList.value.push({
        ...material,
        transferQty: 1
      })
    }
  })

  showMaterialDialog.value = false
  selectedMaterials.value = []
  ElMessage.success(`成功添加 ${selectedMaterials.value.length} 个物料`)
}

// 批量导入
const handleBatchImport = () => {
  ElMessage.info('批量导入功能开发中...')
}

// 禁用日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

// 上传前检查
const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isValidType = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 
                      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
                      .includes(file.type)
  const isValidSize = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error('文件格式不支持')
    return false
  }
  if (!isValidSize) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  return true
}

// 上传成功
const handleUploadSuccess = (response: any, file: any) => {
  ElMessage.success('上传成功')
}

// 重置表单
const handleReset = () => {
  transferFormRef.value?.resetFields()
  materialList.value = []
  fileList.value = []
}

// 保存草稿
const handleSaveDraft = () => {
  ElMessage.success('草稿保存成功')
}

// 提交申请
const handleSubmit = () => {
  if (materialList.value.length === 0) {
    ElMessage.warning('请添加调拨物料')
    return
  }

  if (hasInsufficientStock.value) {
    ElMessage.warning('存在库存不足的物料，请调整调拨数量')
    return
  }

  transferFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        ElMessage.success('调拨申请提交成功')
        router.push('/transfer/list')
      }, 2000)
    }
  })
}

onMounted(() => {
  // 初始化数据
  searchMaterials()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.transfer-create {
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

  .form-card,
  .detail-card,
  .attachment-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    & > div {
      display: flex;
      gap: 12px;
    }
  }

  .summary-info {
    margin-bottom: 20px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 8px;
    
    .summary-item {
      text-align: center;
      
      .label {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 8px;
      }
      
      .value {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        
        &.insufficient {
          color: #ef4444;
        }
      }
    }
  }

  .empty-data {
    padding: 60px 0;
  }

  .material-search {
    margin-bottom: 20px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 8px;
  }

  .text-danger {
    color: #ef4444;
  }
}
</style>