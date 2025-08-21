<template>
  <div class="supplier-management">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">供应商管理</h1>
        <p class="page-description">管理供应商信息、关联物料、采购信息和供应商评价</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd" :icon="Plus">
          新增供应商
        </el-button>
        <el-button type="success" @click="handleImport" :icon="Upload">
          批量导入
        </el-button>
        <el-button type="warning" @click="handleExport" :icon="Download">
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="供应商编码">
          <el-input
            v-model="searchForm.supplierCode"
            placeholder="请输入供应商编码"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="供应商名称">
          <el-input
            v-model="searchForm.supplierName"
            placeholder="请输入供应商名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="供应商类型">
          <el-select
            v-model="searchForm.supplierType"
            placeholder="请选择供应商类型"
            clearable
            style="width: 150px"
          >
            <el-option label="制造商" value="manufacturer" />
            <el-option label="贸易商" value="trader" />
            <el-option label="代理商" value="agent" />
            <el-option label="服务商" value="service" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="待审核" value="pending" />
            <el-option label="黑名单" value="blacklist" />
          </el-select>
        </el-form-item>
        <el-form-item label="评级">
          <el-select
            v-model="searchForm.rating"
            placeholder="请选择评级"
            clearable
            style="width: 120px"
          >
            <el-option label="A级" value="A" />
            <el-option label="B级" value="B" />
            <el-option label="C级" value="C" />
            <el-option label="D级" value="D" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 供应商列表 -->
    <el-card class="table-card" shadow="never">
      <div class="table-header">
        <div class="table-title">
          <span>供应商列表</span>
          <el-tag>共 {{ total }} 家供应商</el-tag>
        </div>
        <div class="table-tools">
          <el-button-group>
            <el-button
              :type="viewMode === 'table' ? 'primary' : 'default'"
              @click="viewMode = 'table'"
              :icon="Grid"
            >
              表格视图
            </el-button>
            <el-button
              :type="viewMode === 'card' ? 'primary' : 'default'"
              @click="viewMode = 'card'"
              :icon="Collection"
            >
              卡片视图
            </el-button>
          </el-button-group>
        </div>
      </div>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'">
        <el-table
          :data="tableData"
          stripe
          style="width: 100%"
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="supplierCode" label="供应商编码" width="120" />
          <el-table-column prop="supplierName" label="供应商名称" min-width="180" />
          <el-table-column prop="supplierType" label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.supplierType)" size="small">
                {{ getTypeLabel(row.supplierType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="contactPerson" label="联系人" width="100" />
          <el-table-column prop="contactPhone" label="联系电话" width="130" />
          <el-table-column prop="rating" label="评级" width="80">
            <template #default="{ row }">
              <el-rate
                :model-value="getRatingValue(row.rating)"
                disabled
                show-text
                :texts="['D级', 'C级', 'B级', 'A级', '优质']"
                size="small"
              />
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" width="360" fixed="right">
            <template #default="{ row }">
              <div style="display: flex; gap: 8px;">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleEdit(row)"
                  :icon="Edit"
                >
                  编辑
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="handleView(row)"
                  :icon="View"
                >
                  详情
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  @click="handleMaterials(row)"
                  :icon="Goods"
                >
                  物料
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDelete(row)"
                  :icon="Delete"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-else class="card-container">
        <div class="supplier-cards">
          <el-card
            v-for="item in tableData"
            :key="item.id"
            class="supplier-card"
            shadow="hover"
          >
            <template #header>
              <div class="card-header">
                <div class="supplier-info">
                  <span class="supplier-code">{{ item.supplierCode }}</span>
                  <el-tag :type="getStatusTagType(item.status)" size="small">
                    {{ getStatusLabel(item.status) }}
                  </el-tag>
                </div>
                <el-rate
                  :model-value="getRatingValue(item.rating)"
                  disabled
                  size="small"
                />
              </div>
            </template>
            <div class="card-content">
              <h4 class="supplier-name">{{ item.supplierName }}</h4>
              <div class="supplier-details">
                <div class="detail-item">
                  <el-icon><OfficeBuilding /></el-icon>
                  <span>类型：{{ getTypeLabel(item.supplierType) }}</span>
                </div>
                <div class="detail-item">
                  <el-icon><User /></el-icon>
                  <span>联系人：{{ item.contactPerson }}</span>
                </div>
                <div class="detail-item">
                  <el-icon><Phone /></el-icon>
                  <span>电话：{{ item.contactPhone }}</span>
                </div>
                <div class="detail-item">
                  <el-icon><LocationInformation /></el-icon>
                  <span>地址：{{ item.address }}</span>
                </div>
              </div>
              <div class="statistics">
                <div class="stat-item">
                  <span class="stat-value">{{ item.materialCount }}</span>
                  <span class="stat-label">关联物料</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ item.orderCount }}</span>
                  <span class="stat-label">采购订单</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ item.cooperationYears }}</span>
                  <span class="stat-label">合作年限</span>
                </div>
              </div>
              <div class="card-actions">
                <el-button type="primary" size="small" @click="handleEdit(item)">
                  编辑
                </el-button>
                <el-button type="success" size="small" @click="handleView(item)">
                  详情
                </el-button>
                <el-button type="warning" size="small" @click="handleMaterials(item)">
                  物料
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 供应商信息对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeTab" type="card">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form
            ref="basicFormRef"
            :model="supplierForm"
            :rules="supplierRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="供应商编码" prop="supplierCode">
                  <el-input
                    v-model="supplierForm.supplierCode"
                    placeholder="请输入供应商编码"
                    :disabled="!!currentId"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="供应商名称" prop="supplierName">
                  <el-input
                    v-model="supplierForm.supplierName"
                    placeholder="请输入供应商名称"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="供应商类型" prop="supplierType">
                  <el-select v-model="supplierForm.supplierType" style="width: 100%">
                    <el-option label="制造商" value="manufacturer" />
                    <el-option label="贸易商" value="trader" />
                    <el-option label="代理商" value="agent" />
                    <el-option label="服务商" value="service" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="评级" prop="rating">
                  <el-select v-model="supplierForm.rating" style="width: 100%">
                    <el-option label="A级" value="A" />
                    <el-option label="B级" value="B" />
                    <el-option label="C级" value="C" />
                    <el-option label="D级" value="D" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系人" prop="contactPerson">
                  <el-input
                    v-model="supplierForm.contactPerson"
                    placeholder="请输入联系人姓名"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话" prop="contactPhone">
                  <el-input
                    v-model="supplierForm.contactPhone"
                    placeholder="请输入联系电话"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="supplierForm.email"
                    placeholder="请输入邮箱地址"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="传真">
                  <el-input
                    v-model="supplierForm.fax"
                    placeholder="请输入传真号码"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="地址">
              <el-input
                v-model="supplierForm.address"
                type="textarea"
                placeholder="请输入详细地址"
                :rows="2"
              />
            </el-form-item>
            <el-form-item label="备注">
              <el-input
                v-model="supplierForm.remark"
                type="textarea"
                placeholder="请输入备注信息"
                :rows="3"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 关联物料 -->
        <el-tab-pane label="关联物料" name="materials">
          <div class="materials-section">
            <div class="section-header">
              <el-button type="primary" size="small" @click="handleAddMaterial">
                添加物料
              </el-button>
            </div>
            <el-table :data="supplierForm.materials" style="width: 100%">
              <el-table-column prop="materialCode" label="物料编码" width="120" />
              <el-table-column prop="materialName" label="物料名称" min-width="150" />
              <el-table-column prop="category" label="分类" width="120" />
              <el-table-column prop="price" label="供应价格" width="120">
                <template #default="{ row }">
                  ¥{{ row.price }}
                </template>
              </el-table-column>
              <el-table-column prop="leadTime" label="供货周期" width="120">
                <template #default="{ row }">
                  {{ row.leadTime }}天
                </template>
              </el-table-column>
              <el-table-column prop="minOrderQty" label="最小订量" width="120" />
              <el-table-column label="操作" width="100">
                <template #default="{ row, $index }">
                  <el-button
                    type="danger"
                    size="small"
                    @click="removeMaterial($index)"
                  >
                    移除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 采购信息 -->
        <el-tab-pane label="采购信息" name="purchase">
          <el-form
            ref="purchaseFormRef"
            :model="supplierForm.purchaseInfo"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="付款方式">
                  <el-select v-model="supplierForm.purchaseInfo.paymentMethod" style="width: 100%">
                    <el-option label="货到付款" value="cod" />
                    <el-option label="预付款" value="prepay" />
                    <el-option label="月结" value="monthly" />
                    <el-option label="票到付款" value="net" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="付款期限">
                  <el-input-number
                    v-model="supplierForm.purchaseInfo.paymentTerm"
                    :min="0"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">天</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="信用额度">
                  <el-input-number
                    v-model="supplierForm.purchaseInfo.creditLimit"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="币种">
                  <el-select v-model="supplierForm.purchaseInfo.currency" style="width: 100%">
                    <el-option label="人民币(CNY)" value="CNY" />
                    <el-option label="美元(USD)" value="USD" />
                    <el-option label="欧元(EUR)" value="EUR" />
                    <el-option label="日元(JPY)" value="JPY" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="银行账户">
                  <el-input
                    v-model="supplierForm.purchaseInfo.bankAccount"
                    placeholder="请输入银行账户"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="开户银行">
                  <el-input
                    v-model="supplierForm.purchaseInfo.bankName"
                    placeholder="请输入开户银行"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="税号">
              <el-input
                v-model="supplierForm.purchaseInfo.taxNumber"
                placeholder="请输入税号"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 评价管理 -->
        <el-tab-pane label="评价管理" name="evaluation">
          <div class="evaluation-section">
            <div class="evaluation-summary">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-statistic title="平均评分" :value="supplierForm.evaluation.avgScore" :precision="1" />
                </el-col>
                <el-col :span="6">
                  <el-statistic title="评价次数" :value="supplierForm.evaluation.evaluationCount" />
                </el-col>
                <el-col :span="6">
                  <el-statistic title="质量评分" :value="supplierForm.evaluation.qualityScore" :precision="1" />
                </el-col>
                <el-col :span="6">
                  <el-statistic title="交期评分" :value="supplierForm.evaluation.deliveryScore" :precision="1" />
                </el-col>
              </el-row>
            </div>
            <div class="evaluation-history">
              <h4>评价历史</h4>
              <el-table :data="supplierForm.evaluation.history" style="width: 100%">
                <el-table-column prop="evaluationDate" label="评价日期" width="120" />
                <el-table-column prop="evaluator" label="评价人" width="100" />
                <el-table-column prop="qualityScore" label="质量评分" width="100">
                  <template #default="{ row }">
                    <el-rate v-model="row.qualityScore" disabled size="small" />
                  </template>
                </el-table-column>
                <el-table-column prop="deliveryScore" label="交期评分" width="100">
                  <template #default="{ row }">
                    <el-rate v-model="row.deliveryScore" disabled size="small" />
                  </template>
                </el-table-column>
                <el-table-column prop="serviceScore" label="服务评分" width="100">
                  <template #default="{ row }">
                    <el-rate v-model="row.serviceScore" disabled size="small" />
                  </template>
                </el-table-column>
                <el-table-column prop="comment" label="评价内容" min-width="200" />
              </el-table>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleSubmit">
            {{ currentId ? '更新' : '保存' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="供应商详情"
      width="70%"
    >
      <el-descriptions :column="3" border>
        <el-descriptions-item label="供应商编码">
          {{ viewData.supplierCode }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商名称">
          {{ viewData.supplierName }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商类型">
          {{ getTypeLabel(viewData.supplierType) }}
        </el-descriptions-item>
        <el-descriptions-item label="联系人">
          {{ viewData.contactPerson }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ viewData.contactPhone }}
        </el-descriptions-item>
        <el-descriptions-item label="邮箱">
          {{ viewData.email }}
        </el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">
          {{ viewData.address }}
        </el-descriptions-item>
        <el-descriptions-item label="评级">
          <el-rate :model-value="getRatingValue(viewData.rating)" disabled />
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(viewData.status)">
            {{ getStatusLabel(viewData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ viewData.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">
          {{ viewData.remark }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 关联物料对话框 -->
    <el-dialog
      v-model="materialDialogVisible"
      title="关联物料管理"
      width="80%"
    >
      <div class="material-management">
        <div class="search-section">
          <el-form inline>
            <el-form-item label="物料编码">
              <el-input v-model="materialSearch.code" placeholder="物料编码" style="width: 150px" />
            </el-form-item>
            <el-form-item label="物料名称">
              <el-input v-model="materialSearch.name" placeholder="物料名称" style="width: 150px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchMaterials">搜索</el-button>
            </el-form-item>
          </el-form>
        </div>
        <el-table :data="availableMaterials" style="width: 100%">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="150" />
          <el-table-column prop="category" label="分类" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="materialDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAddMaterials">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  Plus,
  Search,
  Refresh,
  Edit,
  Delete,
  View,
  Grid,
  Collection,
  Upload,
  Download,
  Goods,
  OfficeBuilding,
  User,
  Phone,
  LocationInformation
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  supplierCode: '',
  supplierName: '',
  supplierType: '',
  status: '',
  rating: ''
})

// 分页配置
const pagination = reactive({
  current: 1,
  size: 20
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)
const selectedRows = ref([])
const viewMode = ref('table')

// 对话框状态
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const materialDialogVisible = ref(false)
const dialogTitle = ref('')
const currentId = ref('')
const activeTab = ref('basic')
const viewData = ref({})

// 物料搜索
const materialSearch = reactive({
  code: '',
  name: ''
})
const availableMaterials = ref([])

// 供应商表单
const supplierForm = reactive({
  supplierCode: '',
  supplierName: '',
  supplierType: '',
  rating: '',
  contactPerson: '',
  contactPhone: '',
  email: '',
  fax: '',
  address: '',
  remark: '',
  status: 'active',
  materials: [],
  purchaseInfo: {
    paymentMethod: '',
    paymentTerm: 0,
    creditLimit: 0,
    currency: 'CNY',
    bankAccount: '',
    bankName: '',
    taxNumber: ''
  },
  evaluation: {
    avgScore: 0,
    evaluationCount: 0,
    qualityScore: 0,
    deliveryScore: 0,
    serviceScore: 0,
    history: []
  }
})

// 表单验证规则
const supplierRules = {
  supplierCode: [{ required: true, message: '请输入供应商编码', trigger: 'blur' }],
  supplierName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  supplierType: [{ required: true, message: '请选择供应商类型', trigger: 'change' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 表单引用
const basicFormRef = ref<FormInstance>()
const purchaseFormRef = ref<FormInstance>()

// 辅助函数
const getTypeLabel = (type: string) => {
  const typeMap = {
    manufacturer: '制造商',
    trader: '贸易商',
    agent: '代理商',
    service: '服务商'
  }
  return typeMap[type] || type
}

const getTypeTagType = (type: string) => {
  const typeMap = {
    manufacturer: 'primary',
    trader: 'success',
    agent: 'warning',
    service: 'info'
  }
  return typeMap[type] || 'default'
}

const getStatusLabel = (status: string) => {
  const statusMap = {
    active: '正常',
    disabled: '禁用',
    pending: '待审核',
    blacklist: '黑名单'
  }
  return statusMap[status] || status
}

const getStatusTagType = (status: string) => {
  const statusMap = {
    active: 'success',
    disabled: 'info',
    pending: 'warning',
    blacklist: 'danger'
  }
  return statusMap[status] || 'default'
}

const getRatingValue = (rating: string) => {
  const ratingMap = {
    'A': 4,
    'B': 3,
    'C': 2,
    'D': 1
  }
  return ratingMap[rating] || 0
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const mockData = [
      {
        id: '1',
        supplierCode: 'SUP001',
        supplierName: '钢铁集团有限公司',
        supplierType: 'manufacturer',
        contactPerson: '张三',
        contactPhone: '138-0000-0001',
        email: 'zhang@steel.com',
        fax: '021-12345678',
        address: '上海市浦东新区钢铁路100号',
        rating: 'A',
        status: 'active',
        materialCount: 15,
        orderCount: 128,
        cooperationYears: 5,
        createTime: '2020-01-15 10:30:00',
        remark: '优质供应商，长期合作伙伴'
      },
      {
        id: '2',
        supplierCode: 'SUP002',
        supplierName: '化工材料贸易公司',
        supplierType: 'trader',
        contactPerson: '李四',
        contactPhone: '139-0000-0002',
        email: 'li@chemical.com',
        fax: '0755-87654321',
        address: '深圳市南山区化工路200号',
        rating: 'B',
        status: 'active',
        materialCount: 8,
        orderCount: 65,
        cooperationYears: 3,
        createTime: '2021-03-20 14:20:00',
        remark: '价格优势明显，交期准时'
      }
    ]
    
    tableData.value = mockData
    total.value = mockData.length
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    supplierCode: '',
    supplierName: '',
    supplierType: '',
    status: '',
    rating: ''
  })
  pagination.current = 1
  loadData()
}

// 添加
const handleAdd = () => {
  dialogTitle.value = '新增供应商'
  currentId.value = ''
  activeTab.value = 'basic'
  resetForm()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑供应商'
  currentId.value = row.id
  activeTab.value = 'basic'
  Object.assign(supplierForm, row)
  dialogVisible.value = true
}

// 查看
const handleView = (row: any) => {
  viewData.value = row
  viewDialogVisible.value = true
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除供应商"${row.supplierName}"吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    // 用户取消删除
  }
}

// 管理关联物料
const handleMaterials = (row: any) => {
  currentId.value = row.id
  materialDialogVisible.value = true
  loadAvailableMaterials()
}

// 导入
const handleImport = () => {
  ElMessage.info('批量导入功能开发中')
}

// 导出
const handleExport = () => {
  ElMessage.info('数据导出功能开发中')
}

// 添加物料
const handleAddMaterial = () => {
  materialDialogVisible.value = true
  loadAvailableMaterials()
}

// 移除物料
const removeMaterial = (index: number) => {
  supplierForm.materials.splice(index, 1)
}

// 搜索物料
const searchMaterials = () => {
  loadAvailableMaterials()
}

// 确认添加物料
const confirmAddMaterials = () => {
  ElMessage.success('物料关联成功')
  materialDialogVisible.value = false
}

// 加载可用物料
const loadAvailableMaterials = async () => {
  try {
    // 模拟API调用
    const mockMaterials = [
      {
        materialCode: 'M001',
        materialName: '钢板A',
        category: '金属材料',
        unit: 'kg'
      },
      {
        materialCode: 'M002',
        materialName: '塑料颗粒B',
        category: '化工原料',
        unit: 'kg'
      }
    ]
    
    availableMaterials.value = mockMaterials
  } catch (error) {
    ElMessage.error('加载物料数据失败')
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(supplierForm, {
    supplierCode: '',
    supplierName: '',
    supplierType: '',
    rating: '',
    contactPerson: '',
    contactPhone: '',
    email: '',
    fax: '',
    address: '',
    remark: '',
    status: 'active',
    materials: [],
    purchaseInfo: {
      paymentMethod: '',
      paymentTerm: 0,
      creditLimit: 0,
      currency: 'CNY',
      bankAccount: '',
      bankName: '',
      taxNumber: ''
    },
    evaluation: {
      avgScore: 0,
      evaluationCount: 0,
      qualityScore: 0,
      deliveryScore: 0,
      serviceScore: 0,
      history: []
    }
  })
}

// 提交
const handleSubmit = async () => {
  try {
    await basicFormRef.value?.validate()
    
    ElMessage.success(currentId.value ? '更新成功' : '保存成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 取消
const handleCancel = () => {
  dialogVisible.value = false
  resetForm()
}

// 选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 分页变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  loadData()
}

const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadData()
}

// 页面加载
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.supplier-management {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-content {
      .page-title {
        font-size: 24px;
        font-weight: 600;
        color: #1f2937;
        margin: 0 0 8px 0;
      }
      
      .page-description {
        color: #6b7280;
        margin: 0;
      }
    }
    
    .header-actions {
      .el-button {
        margin-left: 12px;
      }
    }
  }
  
  .search-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      .table-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 500;
      }
    }
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .card-container {
    .supplier-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
      
      .supplier-card {
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          
          .supplier-info {
            display: flex;
            align-items: center;
            gap: 12px;
            
            .supplier-code {
              font-weight: 600;
              font-size: 16px;
            }
          }
        }
        
        .card-content {
          .supplier-name {
            margin: 0 0 16px 0;
            color: #374151;
          }
          
          .supplier-details {
            .detail-item {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 8px;
              color: #6b7280;
              font-size: 14px;
            }
          }
          
          .statistics {
            display: flex;
            justify-content: space-between;
            margin: 20px 0;
            padding: 16px;
            background-color: #f9fafb;
            border-radius: 8px;
            
            .stat-item {
              text-align: center;
              
              .stat-value {
                display: block;
                font-size: 18px;
                font-weight: 600;
                color: #1f2937;
              }
              
              .stat-label {
                font-size: 12px;
                color: #6b7280;
              }
            }
          }
          
          .card-actions {
            text-align: right;
            
            .el-button {
              margin-left: 8px;
            }
          }
        }
      }
    }
  }
  
  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
  
  .materials-section,
  .evaluation-section {
    .section-header {
      margin-bottom: 16px;
    }
    
    .evaluation-summary {
      margin-bottom: 20px;
      padding: 20px;
      background-color: #f9fafb;
      border-radius: 8px;
    }
    
    .evaluation-history {
      h4 {
        margin-bottom: 16px;
        color: #374151;
      }
    }
  }
  
  .material-management {
    .search-section {
      margin-bottom: 20px;
    }
  }
  
  .dialog-footer {
    text-align: right;
    
    .el-button {
      margin-left: 12px;
    }
  }
}
</style>