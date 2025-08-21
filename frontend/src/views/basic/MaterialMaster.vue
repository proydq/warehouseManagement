<template>
  <div class="material-master">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">物料主数据</h1>
        <p class="page-description">物料基础信息管理和维护</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          创建物料
        </el-button>
        <el-button @click="showCategoryDialog = true">
          <el-icon><Folder /></el-icon>
          分类管理
        </el-button>
        <el-button @click="exportMaterials">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button @click="showImportDialog = true">
          <el-icon><Upload /></el-icon>
          批量导入
        </el-button>
      </div>
    </div>

    <!-- 物料统计 -->
    <div class="material-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon total">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ materialStats.total }}</div>
              <div class="stat-label">物料总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card active">
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ materialStats.active }}</div>
              <div class="stat-label">启用物料</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card warning">
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ materialStats.lowStock }}</div>
              <div class="stat-label">低库存预警</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card category">
            <div class="stat-icon">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ materialStats.categories }}</div>
              <div class="stat-label">物料分类</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 分类树和列表 -->
    <el-row :gutter="20">
      <!-- 左侧分类树 -->
      <el-col :span="6">
        <el-card title="物料分类" class="category-tree-card">
          <template #header>
            <div class="card-header">
              <span>物料分类</span>
              <el-button text @click="showCategoryDialog = true">
                <el-icon><Edit /></el-icon>
                管理
              </el-button>
            </div>
          </template>
          <el-tree
            :data="categoryTree"
            :props="treeProps"
            :expand-on-click-node="false"
            :default-expand-all="true"
            node-key="id"
            @node-click="handleCategoryClick"
          >
            <template #default="{ node, data }">
              <span class="tree-node">
                <el-icon v-if="!data.children || data.children.length === 0"><Document /></el-icon>
                <el-icon v-else><Folder /></el-icon>
                <span class="node-label">{{ node.label }}</span>
                <span class="node-count">({{ data.materialCount || 0 }})</span>
              </span>
            </template>
          </el-tree>
        </el-card>
      </el-col>

      <!-- 右侧物料列表 -->
      <el-col :span="18">
        <!-- 查询筛选 -->
        <el-card class="search-card">
          <el-form :model="searchForm" :inline="true" label-width="80px">
            <el-form-item label="物料编码">
              <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable />
            </el-form-item>
            <el-form-item label="物料名称">
              <el-input v-model="searchForm.materialName" placeholder="请输入物料名称" clearable />
            </el-form-item>
            <el-form-item label="物料状态">
              <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
                <el-option label="启用" value="active" />
                <el-option label="停用" value="inactive" />
                <el-option label="草稿" value="draft" />
              </el-select>
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="searchForm.supplier" placeholder="请选择供应商" clearable>
                <el-option label="供应商A" value="supplierA" />
                <el-option label="供应商B" value="supplierB" />
                <el-option label="供应商C" value="supplierC" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
                查询
              </el-button>
              <el-button @click="handleReset">
                <el-icon><RefreshRight /></el-icon>
                重置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 物料列表 -->
        <el-card>
          <template #header>
            <div class="card-header">
              <span>物料列表</span>
              <div>
                <el-dropdown @command="handleBatchAction">
                  <el-button>
                    批量操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="enable">批量启用</el-dropdown-item>
                      <el-dropdown-item command="disable">批量停用</el-dropdown-item>
                      <el-dropdown-item command="delete">批量删除</el-dropdown-item>
                      <el-dropdown-item command="export" divided>批量导出</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <el-button text @click="refreshData">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
              </div>
            </div>
          </template>

          <el-table 
            :data="materialList" 
            style="width: 100%" 
            v-loading="loading"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="materialCode" label="物料编码" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewMaterial(row)">
                  {{ row.materialCode }}
                </el-button>
              </template>
            </el-table-column>
            <el-table-column prop="materialName" label="物料名称" min-width="200">
              <template #default="{ row }">
                <div class="material-info">
                  <div class="name">{{ row.materialName }}</div>
                  <div class="description">{{ row.description }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="categoryName" label="物料分类" width="120" />
            <el-table-column prop="specification" label="规格型号" width="150" />
            <el-table-column prop="unit" label="基本单位" width="100" />
            <el-table-column prop="unitPrice" label="标准价格" width="120" align="right">
              <template #default="{ row }">
                ¥{{ row.unitPrice.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="supplier" label="主供应商" width="120" />
            <el-table-column prop="stockQty" label="当前库存" width="120" align="right">
              <template #default="{ row }">
                <span :class="getStockClass(row)">
                  {{ row.stockQty.toLocaleString() }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="120" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewMaterial(row)">
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button link type="warning" @click="editMaterial(row)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button 
                  link 
                  :type="row.status === 'active' ? 'info' : 'success'" 
                  @click="toggleStatus(row)"
                >
                  <el-icon><Switch /></el-icon>
                  {{ row.status === 'active' ? '停用' : '启用' }}
                </el-button>
                <el-dropdown @command="(command) => handleMoreAction(command, row)">
                  <el-button link>
                    更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="copy">复制物料</el-dropdown-item>
                      <el-dropdown-item command="history">变更历史</el-dropdown-item>
                      <el-dropdown-item command="stock">库存明细</el-dropdown-item>
                      <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 创建/编辑物料对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEdit ? '编辑物料' : '创建物料'"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-form :model="materialForm" ref="materialFormRef" :rules="materialRules" label-width="100px">
        <el-tabs v-model="activeTab">
          <!-- 基本信息 -->
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="物料编码" prop="materialCode">
                  <el-input v-model="materialForm.materialCode" placeholder="自动生成或手动输入" />
                  <el-button @click="generateMaterialCode" style="margin-top: 8px;" size="small">自动生成</el-button>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="物料名称" prop="materialName">
                  <el-input v-model="materialForm.materialName" placeholder="请输入物料名称" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="物料分类" prop="categoryId">
                  <el-cascader
                    v-model="materialForm.categoryId"
                    :options="categoryOptions"
                    :props="{ checkStrictly: true }"
                    placeholder="请选择物料分类"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="规格型号" prop="specification">
                  <el-input v-model="materialForm.specification" placeholder="请输入规格型号" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="基本单位" prop="unit">
                  <el-select v-model="materialForm.unit" placeholder="请选择单位">
                    <el-option label="个" value="piece" />
                    <el-option label="箱" value="box" />
                    <el-option label="公斤" value="kg" />
                    <el-option label="米" value="meter" />
                    <el-option label="升" value="liter" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="辅助单位">
                  <el-select v-model="materialForm.auxiliaryUnit" placeholder="请选择辅助单位" clearable>
                    <el-option label="个" value="piece" />
                    <el-option label="箱" value="box" />
                    <el-option label="公斤" value="kg" />
                    <el-option label="米" value="meter" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="物料描述">
              <el-input
                v-model="materialForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入物料描述"
              />
            </el-form-item>
          </el-tab-pane>

          <!-- 价格信息 -->
          <el-tab-pane label="价格信息" name="price">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="标准价格" prop="unitPrice">
                  <el-input-number v-model="materialForm.unitPrice" :precision="2" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最新采购价">
                  <el-input-number v-model="materialForm.lastPurchasePrice" :precision="2" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="平均成本">
                  <el-input-number v-model="materialForm.averageCost" :precision="2" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="预算价格">
                  <el-input-number v-model="materialForm.budgetPrice" :precision="2" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <!-- 库存信息 -->
          <el-tab-pane label="库存信息" name="inventory">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="安全库存">
                  <el-input-number v-model="materialForm.safetyStock" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最小库存">
                  <el-input-number v-model="materialForm.minStock" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="最大库存">
                  <el-input-number v-model="materialForm.maxStock" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="采购批量">
                  <el-input-number v-model="materialForm.purchaseBatch" :min="1" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="ABC分类">
                  <el-select v-model="materialForm.abcClass">
                    <el-option label="A类" value="A" />
                    <el-option label="B类" value="B" />
                    <el-option label="C类" value="C" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="生命周期">
                  <el-select v-model="materialForm.lifecycle">
                    <el-option label="新品" value="new" />
                    <el-option label="成熟" value="mature" />
                    <el-option label="淘汰" value="obsolete" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <!-- 供应商信息 -->
          <el-tab-pane label="供应商信息" name="supplier">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="主供应商" prop="supplier">
                  <el-select v-model="materialForm.supplier" placeholder="请选择主供应商">
                    <el-option label="供应商A" value="supplierA" />
                    <el-option label="供应商B" value="supplierB" />
                    <el-option label="供应商C" value="supplierC" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="采购提前期">
                  <el-input-number v-model="materialForm.leadTime" :min="0" style="width: 100%" />
                  <span style="margin-left: 8px;">天</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="备选供应商">
              <el-select v-model="materialForm.alternativeSuppliers" multiple placeholder="请选择备选供应商">
                <el-option label="供应商D" value="supplierD" />
                <el-option label="供应商E" value="supplierE" />
                <el-option label="供应商F" value="supplierF" />
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <!-- 其他属性 -->
          <el-tab-pane label="其他属性" name="other">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="存储条件">
                  <el-select v-model="materialForm.storageCondition">
                    <el-option label="常温" value="normal" />
                    <el-option label="低温" value="low_temp" />
                    <el-option label="冷冻" value="frozen" />
                    <el-option label="阴凉干燥" value="cool_dry" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="保质期">
                  <el-input-number v-model="materialForm.shelfLife" :min="0" style="width: 100%" />
                  <span style="margin-left: 8px;">天</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="是否批次管理">
                  <el-switch v-model="materialForm.isBatchManaged" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="是否序列号管理">
                  <el-switch v-model="materialForm.isSerialManaged" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="是否需要质检">
                  <el-switch v-model="materialForm.requiresQC" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="物料状态">
                  <el-select v-model="materialForm.status">
                    <el-option label="启用" value="active" />
                    <el-option label="停用" value="inactive" />
                    <el-option label="草稿" value="draft" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="备注">
              <el-input
                v-model="materialForm.remarks"
                type="textarea"
                :rows="3"
                placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSaveMaterial" :loading="saveLoading">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 分类管理对话框 -->
    <el-dialog
      v-model="showCategoryDialog"
      title="物料分类管理"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="category-management">
        <div class="category-toolbar">
          <el-button type="primary" @click="addCategory">
            <el-icon><Plus /></el-icon>
            添加分类
          </el-button>
        </div>
        
        <el-table :data="categoryList" style="width: 100%">
          <el-table-column prop="name" label="分类名称" min-width="200">
            <template #default="{ row }">
              <div style="display: flex; align-items: center;">
                <span :style="{ paddingLeft: row.level * 20 + 'px' }">{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="code" label="分类编码" width="120" />
          <el-table-column prop="materialCount" label="物料数量" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                {{ row.status === 'active' ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="editCategory(row)">编辑</el-button>
              <el-button link type="danger" @click="deleteCategory(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCategoryDialog = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  Plus,
  Folder,
  Download,
  Upload,
  Goods,
  CircleCheck,
  Warning,
  Collection,
  Edit,
  Document,
  Search,
  RefreshRight,
  Refresh,
  ArrowDown,
  View,
  Switch
} from '@element-plus/icons-vue'

const router = useRouter()

// 表单引用
const materialFormRef = ref<FormInstance>()

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const showCreateDialog = ref(false)
const showCategoryDialog = ref(false)
const showImportDialog = ref(false)
const isEdit = ref(false)
const activeTab = ref('basic')
const selectedMaterials = ref([])
const selectedCategory = ref('')

// 物料统计
const materialStats = reactive({
  total: 2856,
  active: 2650,
  lowStock: 45,
  categories: 28
})

// 查询表单
const searchForm = reactive({
  materialCode: '',
  materialName: '',
  status: '',
  supplier: ''
})

// 物料表单
const materialForm = reactive({
  materialCode: '',
  materialName: '',
  categoryId: [],
  specification: '',
  unit: '',
  auxiliaryUnit: '',
  description: '',
  unitPrice: 0,
  lastPurchasePrice: 0,
  averageCost: 0,
  budgetPrice: 0,
  safetyStock: 0,
  minStock: 0,
  maxStock: 0,
  purchaseBatch: 1,
  abcClass: 'B',
  lifecycle: 'mature',
  supplier: '',
  leadTime: 7,
  alternativeSuppliers: [],
  storageCondition: 'normal',
  shelfLife: 0,
  isBatchManaged: false,
  isSerialManaged: false,
  requiresQC: false,
  status: 'active',
  remarks: ''
})

// 表单验证规则
const materialRules = {
  materialCode: [{ required: true, message: '请输入物料编码', trigger: 'blur' }],
  materialName: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择物料分类', trigger: 'change' }],
  unit: [{ required: true, message: '请选择基本单位', trigger: 'change' }],
  unitPrice: [{ required: true, message: '请输入标准价格', trigger: 'blur' }],
  supplier: [{ required: true, message: '请选择主供应商', trigger: 'change' }]
}

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 树形属性
const treeProps = {
  children: 'children',
  label: 'name'
}

// 分类树
const categoryTree = ref([
  {
    id: '1',
    name: '原材料',
    materialCount: 856,
    children: [
      { id: '11', name: '钢材', materialCount: 256 },
      { id: '12', name: '塑料', materialCount: 189 },
      { id: '13', name: '化工原料', materialCount: 411 }
    ]
  },
  {
    id: '2',
    name: '半成品',
    materialCount: 645,
    children: [
      { id: '21', name: '机械件', materialCount: 345 },
      { id: '22', name: '电子元件', materialCount: 300 }
    ]
  },
  {
    id: '3',
    name: '成品',
    materialCount: 1355,
    children: [
      { id: '31', name: '设备', materialCount: 688 },
      { id: '32', name: '工具', materialCount: 667 }
    ]
  }
])

// 分类选项（级联选择器用）
const categoryOptions = ref([
  {
    value: '1',
    label: '原材料',
    children: [
      { value: '11', label: '钢材' },
      { value: '12', label: '塑料' },
      { value: '13', label: '化工原料' }
    ]
  },
  {
    value: '2',
    label: '半成品',
    children: [
      { value: '21', label: '机械件' },
      { value: '22', label: '电子元件' }
    ]
  },
  {
    value: '3',
    label: '成品',
    children: [
      { value: '31', label: '设备' },
      { value: '32', label: '工具' }
    ]
  }
])

// 分类列表（扁平化，用于分类管理）
const categoryList = ref([
  { id: '1', name: '原材料', code: 'RM', level: 0, materialCount: 856, status: 'active' },
  { id: '11', name: '钢材', code: 'RM-ST', level: 1, materialCount: 256, status: 'active' },
  { id: '12', name: '塑料', code: 'RM-PL', level: 1, materialCount: 189, status: 'active' },
  { id: '13', name: '化工原料', code: 'RM-CH', level: 1, materialCount: 411, status: 'active' },
  { id: '2', name: '半成品', code: 'SF', level: 0, materialCount: 645, status: 'active' },
  { id: '21', name: '机械件', code: 'SF-MC', level: 1, materialCount: 345, status: 'active' },
  { id: '22', name: '电子元件', code: 'SF-EC', level: 1, materialCount: 300, status: 'active' }
])

// 物料列表
const materialList = ref([
  {
    id: '1',
    materialCode: 'MAT001',
    materialName: '标准螺丝 M8*20',
    description: '不锈钢标准螺丝，规格M8*20',
    categoryName: '机械件',
    specification: 'M8*20',
    unit: '个',
    unitPrice: 0.5,
    supplier: '供应商A',
    stockQty: 15000,
    safetyStock: 1000,
    status: 'active',
    createTime: '2024-01-15'
  },
  {
    id: '2',
    materialCode: 'MAT002',
    materialName: '不锈钢板 2*1000*2000',
    description: '304不锈钢板材',
    categoryName: '钢材',
    specification: '2*1000*2000',
    unit: '张',
    unitPrice: 450.00,
    supplier: '供应商B',
    stockQty: 125,
    safetyStock: 50,
    status: 'active',
    createTime: '2024-01-10'
  },
  {
    id: '3',
    materialCode: 'MAT003',
    materialName: '橡胶密封圈',
    description: '耐高温橡胶密封圈',
    categoryName: '塑料',
    specification: 'Φ50*5',
    unit: '个',
    unitPrice: 2.8,
    supplier: '供应商C',
    stockQty: 850,
    safetyStock: 200,
    status: 'active',
    createTime: '2024-01-08'
  },
  {
    id: '4',
    materialCode: 'MAT004',
    materialName: '铝合金型材 40*40',
    description: '6063-T5铝合金型材',
    categoryName: '钢材',
    specification: '40*40*2mm',
    unit: 'm',
    unitPrice: 35.00,
    supplier: '供应商D',
    stockQty: 500,
    safetyStock: 100,
    status: 'active',
    createTime: '2024-01-12'
  },
  {
    id: '5',
    materialCode: 'MAT005',
    materialName: 'PVC管 DN110',
    description: '给水用PVC管材',
    categoryName: '塑料',
    specification: 'DN110*4.2mm',
    unit: 'm',
    unitPrice: 18.50,
    supplier: '供应商E',
    stockQty: 800,
    safetyStock: 200,
    status: 'active',
    createTime: '2024-01-11'
  },
  {
    id: '6',
    materialCode: 'MAT006',
    materialName: '环氧树脂 E-44',
    description: '通用型环氧树脂',
    categoryName: '化工原料',
    specification: 'E-44型 220kg/桶',
    unit: 'kg',
    unitPrice: 22.00,
    supplier: '供应商F',
    stockQty: 2200,
    safetyStock: 500,
    status: 'active',
    createTime: '2024-01-09'
  },
  {
    id: '7',
    materialCode: 'MAT007',
    materialName: '电子元件-电容',
    description: '贴片电容 0805 10uF',
    categoryName: '电子元件',
    specification: '0805 10uF 16V',
    unit: '个',
    unitPrice: 0.08,
    supplier: '供应商G',
    stockQty: 50000,
    safetyStock: 10000,
    status: 'active',
    createTime: '2024-01-07'
  },
  {
    id: '8',
    materialCode: 'MAT008',
    materialName: '铜排 30*5',
    description: 'T2紫铜排',
    categoryName: '钢材',
    specification: '30*5mm',
    unit: 'kg',
    unitPrice: 65.00,
    supplier: '供应商H',
    stockQty: 150,
    safetyStock: 50,
    status: 'inactive',
    createTime: '2024-01-06'
  },
  {
    id: '9',
    materialCode: 'MAT009',
    materialName: '轴承 6205',
    description: '深沟球轴承',
    categoryName: '机械件',
    specification: '6205-2RS',
    unit: '个',
    unitPrice: 15.50,
    supplier: '供应商I',
    stockQty: 200,
    safetyStock: 50,
    status: 'active',
    createTime: '2024-01-05'
  },
  {
    id: '10',
    materialCode: 'MAT010',
    materialName: '润滑油 SL 5W-30',
    description: '全合成机油',
    categoryName: '化工原料',
    specification: 'SL 5W-30 4L',
    unit: '桶',
    unitPrice: 180.00,
    supplier: '供应商J',
    stockQty: 80,
    safetyStock: 20,
    status: 'active',
    createTime: '2024-01-04'
  },
  {
    id: '11',
    materialCode: 'MAT011',
    materialName: '玻璃纤维布',
    description: '无碱玻璃纤维布',
    categoryName: '原材料',
    specification: '200g/㎡ 1m宽',
    unit: 'm',
    unitPrice: 12.00,
    supplier: '供应商K',
    stockQty: 500,
    safetyStock: 100,
    status: 'active',
    createTime: '2024-01-03'
  },
  {
    id: '12',
    materialCode: 'MAT012',
    materialName: '继电器 24V',
    description: '小型电磁继电器',
    categoryName: '电子元件',
    specification: 'HK4100F-DC24V',
    unit: '个',
    unitPrice: 3.50,
    supplier: '供应商L',
    stockQty: 1000,
    safetyStock: 200,
    status: 'active',
    createTime: '2024-01-02'
  }
])

// 获取库存样式
const getStockClass = (row: any) => {
  if (row.stockQty <= row.safetyStock * 0.5) return 'stock-critical'
  if (row.stockQty <= row.safetyStock) return 'stock-low'
  return ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '启用',
    inactive: '停用',
    draft: '草稿'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    active: 'success',
    inactive: 'info',
    draft: 'warning'
  }
  return typeMap[status] || ''
}

// 生成物料编码
const generateMaterialCode = () => {
  const timestamp = Date.now().toString().slice(-6)
  materialForm.materialCode = `MAT${timestamp}`
}

// 分类点击
const handleCategoryClick = (data: any) => {
  selectedCategory.value = data.id
  // 根据选中分类筛选物料
  loadData()
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    materialCode: '',
    materialName: '',
    status: '',
    supplier: ''
  })
  selectedCategory.value = ''
  handleSearch()
}

// 刷新数据
const refreshData = () => {
  loadData()
}

// 加载数据
const loadData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = materialList.value.length
    loading.value = false
  }, 500)
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedMaterials.value = selection
}

// 查看物料
const viewMaterial = (material: any) => {
  router.push(`/basic/material/detail/${material.id}`)
}

// 编辑物料
const editMaterial = (material: any) => {
  isEdit.value = true
  Object.assign(materialForm, material)
  showCreateDialog.value = true
}

// 切换状态
const toggleStatus = (material: any) => {
  const newStatus = material.status === 'active' ? 'inactive' : 'active'
  const action = newStatus === 'active' ? '启用' : '停用'
  
  ElMessageBox.confirm(`确定要${action}物料"${material.materialName}"吗？`, '确认操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    material.status = newStatus
    ElMessage.success(`${action}成功`)
  })
}

// 更多操作
const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'copy':
      ElMessage.info(`复制物料: ${row.materialCode}`)
      break
    case 'history':
      ElMessage.info(`查看变更历史: ${row.materialCode}`)
      break
    case 'stock':
      ElMessage.info(`查看库存明细: ${row.materialCode}`)
      break
    case 'delete':
      ElMessageBox.confirm(`确定要删除物料"${row.materialName}"吗？`, '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success('删除成功')
        refreshData()
      })
      break
  }
}

// 批量操作
const handleBatchAction = (command: string) => {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请先选择要操作的物料')
    return
  }

  const count = selectedMaterials.value.length
  switch (command) {
    case 'enable':
      ElMessage.success(`已批量启用 ${count} 个物料`)
      break
    case 'disable':
      ElMessage.success(`已批量停用 ${count} 个物料`)
      break
    case 'delete':
      ElMessageBox.confirm(`确定要批量删除 ${count} 个物料吗？`, '批量删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success(`已批量删除 ${count} 个物料`)
        refreshData()
      })
      break
    case 'export':
      ElMessage.success(`正在导出 ${count} 个物料数据`)
      break
  }
}

// 保存物料
const handleSaveMaterial = () => {
  materialFormRef.value?.validate((valid) => {
    if (valid) {
      saveLoading.value = true
      setTimeout(() => {
        saveLoading.value = false
        showCreateDialog.value = false
        ElMessage.success(isEdit.value ? '物料更新成功' : '物料创建成功')
        refreshData()
        resetForm()
      }, 2000)
    }
  })
}

// 重置表单
const resetForm = () => {
  isEdit.value = false
  activeTab.value = 'basic'
  Object.assign(materialForm, {
    materialCode: '',
    materialName: '',
    categoryId: [],
    specification: '',
    unit: '',
    auxiliaryUnit: '',
    description: '',
    unitPrice: 0,
    lastPurchasePrice: 0,
    averageCost: 0,
    budgetPrice: 0,
    safetyStock: 0,
    minStock: 0,
    maxStock: 0,
    purchaseBatch: 1,
    abcClass: 'B',
    lifecycle: 'mature',
    supplier: '',
    leadTime: 7,
    alternativeSuppliers: [],
    storageCondition: 'normal',
    shelfLife: 0,
    isBatchManaged: false,
    isSerialManaged: false,
    requiresQC: false,
    status: 'active',
    remarks: ''
  })
}

// 分类管理
const addCategory = () => {
  ElMessage.info('添加分类功能')
}

const editCategory = (category: any) => {
  ElMessage.info(`编辑分类: ${category.name}`)
}

const deleteCategory = (category: any) => {
  ElMessageBox.confirm(`确定要删除分类"${category.name}"吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

// 导出物料
const exportMaterials = () => {
  ElMessage.success('正在导出物料数据...')
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  loadData()
}

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.material-master {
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

  .material-stats {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      
      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        
        .el-icon {
          font-size: 24px;
        }

        &.total {
          background: #dbeafe;
          color: #2563eb;
        }

        &.active {
          background: #dcfce7;
          color: #16a34a;
        }

        &.warning {
          background: #fef3c7;
          color: #d97706;
        }

        &.category {
          background: #f3e8ff;
          color: #7c3aed;
        }
      }
      
      .stat-content {
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 14px;
          color: #6b7280;
        }
      }
    }
  }

  .category-tree-card {
    height: 600px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .tree-node {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .node-label {
        flex: 1;
      }
      
      .node-count {
        color: #6b7280;
        font-size: 12px;
      }
    }
  }

  .search-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .material-info {
    .name {
      font-weight: 500;
      color: #1f2937;
      margin-bottom: 4px;
    }
    
    .description {
      font-size: 12px;
      color: #6b7280;
    }
  }

  .stock-critical {
    color: #dc2626;
    font-weight: 600;
  }

  .stock-low {
    color: #d97706;
    font-weight: 600;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .category-management {
    .category-toolbar {
      margin-bottom: 20px;
    }
  }
}
</style>