<template>
  <div class="material-list">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>物料管理</h1>
      <el-button type="primary" @click="showCreateDialog = true">
        新增物料
      </el-button>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="物料名称">
          <el-input v-model="searchForm.materialName" placeholder="请输入物料名称" style="width: 200px" />
        </el-form-item>
        <el-form-item label="物料类型">
          <el-select v-model="searchForm.materialType" placeholder="请选择物料类型" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="成品" value="成品" />
            <el-option label="半成品" value="半成品" />
            <el-option label="原材料" value="原材料" />
            <el-option label="耗材" value="耗材" />
            <el-option label="配件" value="配件" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadMaterials">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 物料列表 -->
    <el-card class="table-card">
      <el-table :data="materialList" v-loading="loading">
        <el-table-column prop="materialCode" label="物料编码" width="150" />
        <el-table-column prop="materialName" label="物料名称" min-width="200" />
        <el-table-column prop="materialType" label="物料类型" width="100">
          <template #default="{ row }">
            <span class="material-type">{{ row.materialType }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="unit" label="单位" width="70" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="currentStock" label="当前库存" width="120">
          <template #default="{ row }">
            <span :class="{ 'low-stock': row.currentStock < row.minStock }">
              {{ row.currentStock }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="purchasePrice" label="采购价" width="90">
          <template #default="{ row }">
            ¥{{ row.purchasePrice }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="default">
              {{ row.status === 'active' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="350" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button link type="primary" size="small" @click="viewMaterial(row)">查看</el-button>
              <el-button link type="primary" size="small" @click="editMaterial(row)">编辑</el-button>
              <el-button link type="warning" size="small" @click="adjustStock(row)">调整库存</el-button>
              <el-button link type="success" size="small" @click="printBarcode(row)">打印标签</el-button>
              <el-button link type="danger" size="small" @click="deleteMaterial(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadMaterials"
          @current-change="loadMaterials"
        />
      </div>
    </el-card>

    <!-- 新增/编辑物料对话框 -->
    <el-dialog 
      v-model="showCreateDialog" 
      :title="isEdit ? '编辑物料' : '新增物料'" 
      width="800px"
    >
      <el-form :model="materialForm" :rules="materialRules" ref="materialFormRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料编码" prop="materialCode">
              <el-input v-model="materialForm.materialCode" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="materialName">
              <el-input v-model="materialForm.materialName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料类型">
              <el-select v-model="materialForm.materialType" style="width: 100%">
                <el-option label="成品" value="成品" />
                <el-option label="半成品" value="半成品" />
                <el-option label="原材料" value="原材料" />
                <el-option label="耗材" value="耗材" />
                <el-option label="配件" value="配件" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计量单位">
              <el-select v-model="materialForm.unit" style="width: 100%">
                <el-option label="个(PCS)" value="PCS" />
                <el-option label="盒(BOX)" value="BOX" />
                <el-option label="包(PACK)" value="PACK" />
                <el-option label="瓶(BTL)" value="BTL" />
                <el-option label="卷(ROLL)" value="ROLL" />
                <el-option label="套(SET)" value="SET" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号">
              <el-input v-model="materialForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌">
              <el-input v-model="materialForm.brand" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小库存">
              <el-input-number v-model="materialForm.minStock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大库存">
              <el-input-number v-model="materialForm.maxStock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购价">
              <el-input-number v-model="materialForm.purchasePrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售价">
              <el-input-number v-model="materialForm.salePrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="materialForm.remark" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="saveMaterial" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看物料对话框 -->
    <el-dialog v-model="showViewDialog" title="物料详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="物料编码">{{ viewMaterialData.materialCode }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ viewMaterialData.materialName }}</el-descriptions-item>
        <el-descriptions-item label="物料类型">{{ viewMaterialData.materialType }}</el-descriptions-item>
        <el-descriptions-item label="计量单位">{{ viewMaterialData.unit }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ viewMaterialData.specification }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ viewMaterialData.brand }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">
          <span :class="{ 'low-stock': viewMaterialData.currentStock < viewMaterialData.minStock }">
            {{ viewMaterialData.currentStock }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="最小库存">{{ viewMaterialData.minStock }}</el-descriptions-item>
        <el-descriptions-item label="最大库存">{{ viewMaterialData.maxStock }}</el-descriptions-item>
        <el-descriptions-item label="采购价">¥{{ viewMaterialData.purchasePrice }}</el-descriptions-item>
        <el-descriptions-item label="销售价">¥{{ viewMaterialData.salePrice }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewMaterialData.status === 'active' ? 'success' : 'danger'">
            {{ viewMaterialData.status === 'active' ? '启用' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ viewMaterialData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间" :span="2">{{ viewMaterialData.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewMaterialData.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      
      <template #footer>
        <el-button @click="showViewDialog = false">关闭</el-button>
        <el-button type="primary" @click="editMaterial(viewMaterialData); showViewDialog = false">编辑</el-button>
      </template>
    </el-dialog>

    <!-- 库存调整对话框 -->
    <el-dialog v-model="showStockDialog" title="库存调整" width="400px">
      <el-form :model="stockForm" label-width="120px">
        <el-form-item label="物料编码">
          <el-input v-model="stockForm.materialCode" disabled />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="stockForm.materialName" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input v-model="stockForm.currentStock" disabled />
        </el-form-item>
        <el-form-item label="调整数量">
          <el-input-number 
            v-model="stockForm.quantity" 
            :precision="3" 
            style="width: 100%" 
            placeholder="输入调整数量"
          />
          <div class="help-text">
            正数为增加库存，负数为减少库存<br>
            调整后库存: {{ Number(stockForm.currentStock) + Number(stockForm.quantity || 0) }}
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showStockDialog = false">取消</el-button>
        <el-button type="primary" @click="saveStockAdjustment" :loading="saving">确认调整</el-button>
      </template>
    </el-dialog>

    <!-- 打印标签对话框 -->
    <el-dialog v-model="showPrintDialog" title="打印物料标签" width="600px">
      <div class="print-preview">
        <div class="barcode-label" ref="labelRef">
          <div class="label-header">
            <h3>{{ printMaterialData.materialName }}</h3>
            <div class="material-code">编码: {{ printMaterialData.materialCode }}</div>
          </div>
          
          <div class="barcode-section">
            <div class="barcode-container">
              <svg ref="barcodeRef" class="barcode"></svg>
            </div>
            <div class="barcode-text">{{ printMaterialData.materialCode }}</div>
          </div>
          
          <div class="label-info">
            <div class="info-row">
              <span>类型: {{ printMaterialData.materialType }}</span>
              <span>单位: {{ printMaterialData.unit }}</span>
            </div>
            <div class="info-row">
              <span>规格: {{ printMaterialData.specification || '无' }}</span>
            </div>
            <div class="info-row">
              <span>品牌: {{ printMaterialData.brand || '无' }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="print-settings">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="打印数量">
              <el-input-number v-model="printQuantity" :min="1" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标签规格">
              <el-select v-model="labelSize">
                <el-option label="50x30mm" value="50x30" />
                <el-option label="60x40mm" value="60x40" />
                <el-option label="70x50mm" value="70x50" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      
      <template #footer>
        <el-button @click="showPrintDialog = false">取消</el-button>
        <el-button type="primary" @click="handlePrint">打印</el-button>
        <el-button type="success" @click="handlePreview">预览</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import {
  getMaterialPage,
  addMaterial,
  updateMaterial,
  deleteMaterial as apiDeleteMaterial,
  updateMaterialStock,
  type Material,
  type MaterialQuery
} from '@/api/material'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const materialList = ref<Material[]>([])
const showCreateDialog = ref(false)
const showStockDialog = ref(false)
const showViewDialog = ref(false)
const showPrintDialog = ref(false)
const isEdit = ref(false)
const materialFormRef = ref<FormInstance>()
const viewMaterialData = ref<Material>({})
const printMaterialData = ref<Material>({})
const labelRef = ref()
const barcodeRef = ref()
const printQuantity = ref(1)
const labelSize = ref('60x40')

// 搜索表单
const searchForm = reactive<MaterialQuery>({
  materialName: '',
  materialType: '',
  status: ''
})

// 分页信息
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 物料表单
const materialForm = reactive<Material>({
  materialCode: '',
  materialName: '',
  materialType: '',
  specification: '',
  unit: 'PCS',
  brand: '',
  minStock: 0,
  maxStock: 0,
  purchasePrice: 0,
  salePrice: 0,
  status: 'active',
  remark: ''
})

// 库存调整表单
const stockForm = reactive({
  materialCode: '',
  materialName: '',
  currentStock: 0,
  quantity: 0
})

// 表单验证规则
const materialRules = {
  materialCode: [
    { required: true, message: '请输入物料编码', trigger: 'blur' }
  ],
  materialName: [
    { required: true, message: '请输入物料名称', trigger: 'blur' }
  ]
}

// 加载物料数据
const loadMaterials = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...searchForm
    }
    const response = await getMaterialPage(params)
    if (response.code === 200) {
      materialList.value = response.data.records || []
      pagination.total = response.data.total || response.data.records?.length || 0
    }
  } catch (error) {
    console.error('加载物料数据失败:', error)
    ElMessage.error('加载物料数据失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    materialName: '',
    materialType: '',
    status: ''
  })
  pagination.current = 1
  loadMaterials()
}

// 重置表单
const resetMaterialForm = () => {
  Object.assign(materialForm, {
    materialCode: '',
    materialName: '',
    materialType: '',
    specification: '',
    unit: 'PCS',
    brand: '',
    minStock: 0,
    maxStock: 0,
    purchasePrice: 0,
    salePrice: 0,
    status: 'active',
    remark: ''
  })
}

// 查看物料
const viewMaterial = (material: Material) => {
  showViewDialog.value = true
  viewMaterialData.value = { ...material }
}

// 编辑物料
const editMaterial = (material: Material) => {
  isEdit.value = true
  Object.assign(materialForm, material)
  showCreateDialog.value = true
}

// 保存物料
const saveMaterial = async () => {
  if (!materialFormRef.value) return
  
  await materialFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        let response
        if (isEdit.value) {
          response = await updateMaterial(materialForm)
        } else {
          response = await addMaterial(materialForm)
        }
        
        if (response.code === 200) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          showCreateDialog.value = false
          resetMaterialForm()
          loadMaterials()
        } else {
          ElMessage.error(response.message || '操作失败')
        }
      } catch (error: any) {
        ElMessage.error(error.message || '操作失败')
      } finally {
        saving.value = false
      }
    }
  })
}

// 删除物料
const deleteMaterial = async (material: Material) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除物料"${material.materialName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await apiDeleteMaterial(material.id!)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadMaterials()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

// 调整库存
const adjustStock = (material: Material) => {
  Object.assign(stockForm, {
    materialCode: material.materialCode,
    materialName: material.materialName,
    currentStock: material.currentStock,
    quantity: 0
  })
  showStockDialog.value = true
}

// 保存库存调整
const saveStockAdjustment = async () => {
  // 移除数量为0的检查，允许调整为0
  if (stockForm.quantity == null || stockForm.quantity === '') {
    ElMessage.warning('请输入调整数量')
    return
  }
  
  // 检查调整后是否会成为负数
  const newStock = Number(stockForm.currentStock) + Number(stockForm.quantity)
  if (newStock < 0) {
    ElMessage.warning(`调整后库存不能为负数，当前库存: ${stockForm.currentStock}，调整量: ${stockForm.quantity}`)
    return
  }
  
  saving.value = true
  try {
    const response = await updateMaterialStock(stockForm.materialCode, Number(stockForm.quantity))
    if (response.code === 200) {
      ElMessage.success('库存调整成功')
      showStockDialog.value = false
      loadMaterials()
    } else {
      ElMessage.error(response.message || '库存调整失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '库存调整失败')
  } finally {
    saving.value = false
  }
}

// 打印条码标签
const printBarcode = (material: Material) => {
  printMaterialData.value = { ...material }
  showPrintDialog.value = true
  
  // 延迟生成条码，确保DOM已渲染
  nextTick(() => {
    generateBarcode(material.materialCode)
  })
}

// 生成条码
const generateBarcode = (code: string) => {
  if (!barcodeRef.value || !code) return
  
  // 清空之前的条码
  barcodeRef.value.innerHTML = ''
  
  // 使用简单的SVG条码（Code 128风格）
  const svg = barcodeRef.value
  svg.setAttribute('width', '200')
  svg.setAttribute('height', '50')
  
  // 创建条码条纹
  let x = 0
  const barWidth = 2
  
  for (let i = 0; i < code.length; i++) {
    const char = code.charCodeAt(i)
    const pattern = char % 2 === 0 ? [1, 0, 1, 0] : [0, 1, 0, 1]
    
    pattern.forEach((bar, index) => {
      if (bar === 1) {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        rect.setAttribute('x', x.toString())
        rect.setAttribute('y', '0')
        rect.setAttribute('width', barWidth.toString())
        rect.setAttribute('height', '40')
        rect.setAttribute('fill', 'black')
        svg.appendChild(rect)
      }
      x += barWidth
    })
  }
}

// 处理打印
const handlePrint = () => {
  const printContent = labelRef.value.outerHTML
  const printWindow = window.open('', '_blank')
  
  printWindow?.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>物料标签打印</title>
      <style>
        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
        .barcode-label { 
          width: ${labelSize.value === '50x30' ? '50mm' : labelSize.value === '60x40' ? '60mm' : '70mm'}; 
          height: ${labelSize.value === '50x30' ? '30mm' : labelSize.value === '60x40' ? '40mm' : '50mm'}; 
          border: 1px solid #ddd; 
          padding: 5mm; 
          page-break-after: always;
          display: inline-block;
          margin: 5mm;
        }
        .label-header h3 { font-size: 12px; margin: 0 0 2mm 0; }
        .material-code { font-size: 10px; margin-bottom: 2mm; }
        .barcode-section { text-align: center; margin: 2mm 0; }
        .barcode-text { font-size: 8px; margin-top: 1mm; }
        .label-info { font-size: 8px; line-height: 1.2; }
        .info-row { margin: 1mm 0; }
        @media print {
          body { margin: 0; }
          .barcode-label { margin: 0; }
        }
      </style>
    </head>
    <body>
      ${Array(printQuantity.value).fill(printContent).join('')}
    </body>
    </html>
  `)
  
  printWindow?.document.close()
  printWindow?.print()
  
  showPrintDialog.value = false
  ElMessage.success(`已发送 ${printQuantity.value} 张标签到打印机`)
}

// 处理预览
const handlePreview = () => {
  const printContent = labelRef.value.outerHTML
  const previewWindow = window.open('', '_blank')
  
  previewWindow?.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>标签预览</title>
      <style>
        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; background: #f5f5f5; }
        .barcode-label { 
          width: 60mm; 
          height: 40mm; 
          border: 1px solid #ddd; 
          padding: 5mm; 
          background: white;
          display: inline-block;
          margin: 5mm;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .label-header h3 { font-size: 12px; margin: 0 0 2mm 0; }
        .material-code { font-size: 10px; margin-bottom: 2mm; }
        .barcode-section { text-align: center; margin: 2mm 0; }
        .barcode-text { font-size: 8px; margin-top: 1mm; }
        .label-info { font-size: 8px; line-height: 1.2; }
        .info-row { margin: 1mm 0; }
      </style>
    </head>
    <body>
      <h2>标签预览 (${printQuantity.value} 张)</h2>
      ${Array(printQuantity.value).fill(printContent).join('')}
    </body>
    </html>
  `)
  
  previewWindow?.document.close()
}

// 组件挂载后加载数据
onMounted(() => {
  loadMaterials()
})

// 监听对话框关闭，重置表单
const handleDialogClose = () => {
  isEdit.value = false
  resetMaterialForm()
  materialFormRef.value?.resetFields()
}
</script>

<style scoped>
.material-list {
  padding: 20px;
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.search-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.low-stock {
  color: #f56c6c;
  font-weight: bold;
}

.help-text {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

.action-buttons .el-button {
  margin: 0;
}

.material-type {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

:deep(.el-tag) {
  font-size: 12px !important;
  font-weight: 500 !important;
  padding: 4px 8px !important;
}

.table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.table-card .el-table {
  flex: 1;
}

:deep(.el-table .cell) {
  font-size: 14px;
}

/* 打印样式 */
.print-preview {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.barcode-label {
  width: 240px;
  height: 160px;
  background: white;
  border: 1px solid #ddd;
  padding: 10px;
  margin: 0 auto;
  display: block;
}

.label-header {
  text-align: center;
  margin-bottom: 8px;
}

.label-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.material-code {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.barcode-section {
  text-align: center;
  margin: 8px 0;
}

.barcode-container {
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
}

.barcode {
  border: 1px solid #eee;
}

.barcode-text {
  font-size: 10px;
  font-family: monospace;
  color: #333;
}

.label-info {
  font-size: 10px;
  line-height: 1.4;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin: 2px 0;
}

.info-row span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.print-settings {
  border-top: 1px solid #eee;
  padding-top: 20px;
}

</style>