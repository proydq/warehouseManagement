<template>
  <div class="warehouse-settings">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">仓库设置</h1>
        <p class="page-description">管理仓库信息、仓库类型、负责人设置和仓库属性配置</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd" :icon="Plus">
          新建仓库
        </el-button>
        <el-button type="success" @click="handleBatchConfig" :icon="Setting">
          批量配置
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="仓库编码">
          <el-input
            v-model="searchForm.warehouseCode"
            placeholder="请输入仓库编码"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="仓库名称">
          <el-input
            v-model="searchForm.warehouseName"
            placeholder="请输入仓库名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="仓库类型">
          <el-select
            v-model="searchForm.warehouseType"
            placeholder="请选择仓库类型"
            clearable
            style="width: 150px"
          >
            <el-option label="成品仓" value="finished" />
            <el-option label="原料仓" value="material" />
            <el-option label="半成品仓" value="semi_finished" />
            <el-option label="废料仓" value="waste" />
            <el-option label="退货仓" value="return" />
            <el-option label="虚拟仓" value="virtual" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="维护中" value="maintenance" />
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

    <!-- 仓库列表 -->
    <el-card class="table-card" shadow="never">
      <div class="table-header">
        <div class="table-title">
          <span>仓库列表</span>
          <el-tag>共 {{ total }} 个仓库</el-tag>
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
          <el-table-column prop="warehouseCode" label="仓库编码" width="120" />
          <el-table-column prop="warehouseName" label="仓库名称" min-width="150" />
          <el-table-column prop="warehouseType" label="仓库类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.warehouseType)" size="small">
                {{ getTypeLabel(row.warehouseType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="manager" label="负责人" width="100" />
          <el-table-column prop="address" label="地址" min-width="200" />
          <el-table-column prop="totalArea" label="总面积" width="100">
            <template #default="{ row }">
              {{ row.totalArea }}㎡
            </template>
          </el-table-column>
          <el-table-column prop="capacity" label="容量" width="100">
            <template #default="{ row }">
              {{ row.capacity }}m³
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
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
                  @click="handleAreas(row)"
                  :icon="Grid"
                >
                  库区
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
        <div class="warehouse-cards">
          <el-card
            v-for="item in tableData"
            :key="item.id"
            class="warehouse-card"
            shadow="hover"
          >
            <template #header>
              <div class="card-header">
                <div class="warehouse-info">
                  <span class="warehouse-code">{{ item.warehouseCode }}</span>
                  <el-tag :type="getStatusTagType(item.status)" size="small">
                    {{ getStatusLabel(item.status) }}
                  </el-tag>
                </div>
                <el-tag :type="getTypeTagType(item.warehouseType)" size="small">
                  {{ getTypeLabel(item.warehouseType) }}
                </el-tag>
              </div>
            </template>
            <div class="card-content">
              <h4 class="warehouse-name">{{ item.warehouseName }}</h4>
              <div class="warehouse-details">
                <div class="detail-item">
                  <el-icon><User /></el-icon>
                  <span>负责人：{{ item.manager }}</span>
                </div>
                <div class="detail-item">
                  <el-icon><LocationInformation /></el-icon>
                  <span>地址：{{ item.address }}</span>
                </div>
                <div class="detail-item">
                  <el-icon><Phone /></el-icon>
                  <span>电话：{{ item.phone }}</span>
                </div>
              </div>
              <div class="statistics">
                <div class="stat-item">
                  <span class="stat-value">{{ item.totalArea }}㎡</span>
                  <span class="stat-label">总面积</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ item.capacity }}m³</span>
                  <span class="stat-label">容量</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ item.areaCount }}</span>
                  <span class="stat-label">库区数</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ item.utilizationRate }}%</span>
                  <span class="stat-label">利用率</span>
                </div>
              </div>
              <div class="card-actions">
                <el-button type="primary" size="small" @click="handleEdit(item)">
                  编辑
                </el-button>
                <el-button type="success" size="small" @click="handleView(item)">
                  详情
                </el-button>
                <el-button type="warning" size="small" @click="handleAreas(item)">
                  库区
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

    <!-- 仓库信息对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="70%"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeTab" type="card">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form
            ref="basicFormRef"
            :model="warehouseForm"
            :rules="warehouseRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="仓库编码" prop="warehouseCode">
                  <el-input
                    v-model="warehouseForm.warehouseCode"
                    placeholder="请输入仓库编码"
                    :disabled="!!currentId"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="仓库名称" prop="warehouseName">
                  <el-input
                    v-model="warehouseForm.warehouseName"
                    placeholder="请输入仓库名称"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="仓库类型" prop="warehouseType">
                  <el-select v-model="warehouseForm.warehouseType" style="width: 100%">
                    <el-option label="成品仓" value="finished" />
                    <el-option label="原料仓" value="material" />
                    <el-option label="半成品仓" value="semi_finished" />
                    <el-option label="废料仓" value="waste" />
                    <el-option label="退货仓" value="return" />
                    <el-option label="虚拟仓" value="virtual" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="负责人" prop="manager">
                  <el-select v-model="warehouseForm.manager" style="width: 100%" filterable>
                    <el-option label="张三" value="zhang3" />
                    <el-option label="李四" value="li4" />
                    <el-option label="王五" value="wang5" />
                    <el-option label="赵六" value="zhao6" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系电话" prop="phone">
                  <el-input
                    v-model="warehouseForm.phone"
                    placeholder="请输入联系电话"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="邮箱">
                  <el-input
                    v-model="warehouseForm.email"
                    placeholder="请输入邮箱地址"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="地址" prop="address">
              <el-input
                v-model="warehouseForm.address"
                type="textarea"
                placeholder="请输入详细地址"
                :rows="2"
              />
            </el-form-item>
            <el-form-item label="描述">
              <el-input
                v-model="warehouseForm.description"
                type="textarea"
                placeholder="请输入仓库描述"
                :rows="3"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 仓库属性 -->
        <el-tab-pane label="仓库属性" name="properties">
          <el-form
            ref="propertiesFormRef"
            :model="warehouseForm.properties"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="总面积" prop="totalArea">
                  <el-input-number
                    v-model="warehouseForm.properties.totalArea"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">㎡</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="有效面积" prop="effectiveArea">
                  <el-input-number
                    v-model="warehouseForm.properties.effectiveArea"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">㎡</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="容量" prop="capacity">
                  <el-input-number
                    v-model="warehouseForm.properties.capacity"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">m³</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最大承重" prop="maxWeight">
                  <el-input-number
                    v-model="warehouseForm.properties.maxWeight"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">吨</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="层高" prop="height">
                  <el-input-number
                    v-model="warehouseForm.properties.height"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">米</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="温度范围">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <el-input-number
                      v-model="warehouseForm.properties.minTemperature"
                      :precision="1"
                      style="width: 100px"
                    />
                    <span>~</span>
                    <el-input-number
                      v-model="warehouseForm.properties.maxTemperature"
                      :precision="1"
                      style="width: 100px"
                    />
                    <span>℃</span>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="湿度范围">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <el-input-number
                      v-model="warehouseForm.properties.minHumidity"
                      :min="0"
                      :max="100"
                      :precision="1"
                      style="width: 100px"
                    />
                    <span>~</span>
                    <el-input-number
                      v-model="warehouseForm.properties.maxHumidity"
                      :min="0"
                      :max="100"
                      :precision="1"
                      style="width: 100px"
                    />
                    <span>%</span>
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="是否恒温">
                  <el-switch
                    v-model="warehouseForm.properties.constantTemperature"
                    active-text="是"
                    inactive-text="否"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="特殊属性">
              <el-checkbox-group v-model="warehouseForm.properties.specialAttributes">
                <el-checkbox label="危险品仓库">危险品仓库</el-checkbox>
                <el-checkbox label="冷链仓库">冷链仓库</el-checkbox>
                <el-checkbox label="防潮仓库">防潮仓库</el-checkbox>
                <el-checkbox label="防火仓库">防火仓库</el-checkbox>
                <el-checkbox label="防爆仓库">防爆仓库</el-checkbox>
                <el-checkbox label="洁净仓库">洁净仓库</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 系统配置 -->
        <el-tab-pane label="系统配置" name="config">
          <el-form
            ref="configFormRef"
            :model="warehouseForm.config"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="自动分配库位">
                  <el-switch
                    v-model="warehouseForm.config.autoAllocateLocation"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="批次管理">
                  <el-switch
                    v-model="warehouseForm.config.batchManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="序列号管理">
                  <el-switch
                    v-model="warehouseForm.config.serialManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="效期管理">
                  <el-switch
                    v-model="warehouseForm.config.expiryManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="负库存控制">
                  <el-switch
                    v-model="warehouseForm.config.negativeStockControl"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="库位混放">
                  <el-switch
                    v-model="warehouseForm.config.mixedStorage"
                    active-text="允许"
                    inactive-text="禁止"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="出库策略">
              <el-select v-model="warehouseForm.config.outboundStrategy" style="width: 200px">
                <el-option label="FIFO (先进先出)" value="FIFO" />
                <el-option label="LIFO (后进先出)" value="LIFO" />
                <el-option label="FEFO (先到期先出)" value="FEFO" />
                <el-option label="手动指定" value="MANUAL" />
              </el-select>
            </el-form-item>
            <el-form-item label="预警阈值">
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-input-number
                    v-model="warehouseForm.config.lowStockThreshold"
                    :min="0"
                    :max="100"
                    :precision="0"
                    style="width: 100%"
                  />
                  <div style="text-align: center; font-size: 12px; color: #999;">低库存(%)</div>
                </el-col>
                <el-col :span="8">
                  <el-input-number
                    v-model="warehouseForm.config.highStockThreshold"
                    :min="0"
                    :max="100"
                    :precision="0"
                    style="width: 100%"
                  />
                  <div style="text-align: center; font-size: 12px; color: #999;">高库存(%)</div>
                </el-col>
                <el-col :span="8">
                  <el-input-number
                    v-model="warehouseForm.config.expiryThreshold"
                    :min="0"
                    :precision="0"
                    style="width: 100%"
                  />
                  <div style="text-align: center; font-size: 12px; color: #999;">临期天数</div>
                </el-col>
              </el-row>
            </el-form-item>
          </el-form>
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
      title="仓库详情"
      width="70%"
    >
      <el-descriptions :column="3" border>
        <el-descriptions-item label="仓库编码">
          {{ viewData.warehouseCode }}
        </el-descriptions-item>
        <el-descriptions-item label="仓库名称">
          {{ viewData.warehouseName }}
        </el-descriptions-item>
        <el-descriptions-item label="仓库类型">
          {{ getTypeLabel(viewData.warehouseType) }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人">
          {{ viewData.manager }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ viewData.phone }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(viewData.status)">
            {{ getStatusLabel(viewData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="地址" :span="3">
          {{ viewData.address }}
        </el-descriptions-item>
        <el-descriptions-item label="总面积">
          {{ viewData.totalArea }}㎡
        </el-descriptions-item>
        <el-descriptions-item label="容量">
          {{ viewData.capacity }}m³
        </el-descriptions-item>
        <el-descriptions-item label="利用率">
          {{ viewData.utilizationRate }}%
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="3">
          {{ viewData.description }}
        </el-descriptions-item>
      </el-descriptions>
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
  Setting,
  User,
  Phone,
  LocationInformation
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  warehouseCode: '',
  warehouseName: '',
  warehouseType: '',
  status: ''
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
const dialogTitle = ref('')
const currentId = ref('')
const activeTab = ref('basic')
const viewData = ref({})

// 仓库表单
const warehouseForm = reactive({
  warehouseCode: '',
  warehouseName: '',
  warehouseType: '',
  manager: '',
  phone: '',
  email: '',
  address: '',
  description: '',
  status: 'active',
  properties: {
    totalArea: 0,
    effectiveArea: 0,
    capacity: 0,
    maxWeight: 0,
    height: 0,
    minTemperature: 0,
    maxTemperature: 30,
    minHumidity: 30,
    maxHumidity: 70,
    constantTemperature: false,
    specialAttributes: []
  },
  config: {
    autoAllocateLocation: true,
    batchManagement: true,
    serialManagement: false,
    expiryManagement: true,
    negativeStockControl: true,
    mixedStorage: false,
    outboundStrategy: 'FIFO',
    lowStockThreshold: 20,
    highStockThreshold: 80,
    expiryThreshold: 30
  }
})

// 表单验证规则
const warehouseRules = {
  warehouseCode: [{ required: true, message: '请输入仓库编码', trigger: 'blur' }],
  warehouseName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
  warehouseType: [{ required: true, message: '请选择仓库类型', trigger: 'change' }],
  manager: [{ required: true, message: '请选择负责人', trigger: 'change' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }]
}

// 表单引用
const basicFormRef = ref<FormInstance>()
const propertiesFormRef = ref<FormInstance>()
const configFormRef = ref<FormInstance>()

// 辅助函数
const getTypeLabel = (type: string) => {
  const typeMap = {
    finished: '成品仓',
    material: '原料仓',
    semi_finished: '半成品仓',
    waste: '废料仓',
    return: '退货仓',
    virtual: '虚拟仓'
  }
  return typeMap[type] || type
}

const getTypeTagType = (type: string) => {
  const typeMap = {
    finished: 'primary',
    material: 'success',
    semi_finished: 'warning',
    waste: 'danger',
    return: 'info',
    virtual: ''
  }
  return typeMap[type] || 'default'
}

const getStatusLabel = (status: string) => {
  const statusMap = {
    active: '启用',
    disabled: '禁用',
    maintenance: '维护中'
  }
  return statusMap[status] || status
}

const getStatusTagType = (status: string) => {
  const statusMap = {
    active: 'success',
    disabled: 'info',
    maintenance: 'warning'
  }
  return statusMap[status] || 'default'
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
        warehouseCode: 'WH001',
        warehouseName: '主仓库',
        warehouseType: 'finished',
        manager: '张三',
        phone: '138-0000-0001',
        email: 'zhang@company.com',
        address: '上海市浦东新区工业路100号',
        totalArea: 5000,
        capacity: 15000,
        areaCount: 8,
        utilizationRate: 75,
        status: 'active',
        description: '公司主要仓库，用于存储成品'
      },
      {
        id: '2',
        warehouseCode: 'WH002',
        warehouseName: '原料仓库',
        warehouseType: 'material',
        manager: '李四',
        phone: '139-0000-0002',
        email: 'li@company.com',
        address: '上海市浦东新区原料路200号',
        totalArea: 3000,
        capacity: 9000,
        areaCount: 5,
        utilizationRate: 60,
        status: 'active',
        description: '专门用于存储原材料'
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
    warehouseCode: '',
    warehouseName: '',
    warehouseType: '',
    status: ''
  })
  pagination.current = 1
  loadData()
}

// 添加
const handleAdd = () => {
  dialogTitle.value = '新建仓库'
  currentId.value = ''
  activeTab.value = 'basic'
  resetForm()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑仓库'
  currentId.value = row.id
  activeTab.value = 'basic'
  Object.assign(warehouseForm, row)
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
      `确定要删除仓库"${row.warehouseName}"吗？`,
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

// 管理库区
const handleAreas = (row: any) => {
  ElMessage.info('库区管理功能开发中')
}

// 批量配置
const handleBatchConfig = () => {
  ElMessage.info('批量配置功能开发中')
}

// 重置表单
const resetForm = () => {
  Object.assign(warehouseForm, {
    warehouseCode: '',
    warehouseName: '',
    warehouseType: '',
    manager: '',
    phone: '',
    email: '',
    address: '',
    description: '',
    status: 'active',
    properties: {
      totalArea: 0,
      effectiveArea: 0,
      capacity: 0,
      maxWeight: 0,
      height: 0,
      minTemperature: 0,
      maxTemperature: 30,
      minHumidity: 30,
      maxHumidity: 70,
      constantTemperature: false,
      specialAttributes: []
    },
    config: {
      autoAllocateLocation: true,
      batchManagement: true,
      serialManagement: false,
      expiryManagement: true,
      negativeStockControl: true,
      mixedStorage: false,
      outboundStrategy: 'FIFO',
      lowStockThreshold: 20,
      highStockThreshold: 80,
      expiryThreshold: 30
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
.warehouse-settings {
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
    .warehouse-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
      
      .warehouse-card {
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          
          .warehouse-info {
            display: flex;
            align-items: center;
            gap: 12px;
            
            .warehouse-code {
              font-weight: 600;
              font-size: 16px;
            }
          }
        }
        
        .card-content {
          .warehouse-name {
            margin: 0 0 16px 0;
            color: #374151;
          }
          
          .warehouse-details {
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
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin: 20px 0;
            padding: 16px;
            background-color: #f9fafb;
            border-radius: 8px;
            
            .stat-item {
              text-align: center;
              
              .stat-value {
                display: block;
                font-size: 16px;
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
  
  .dialog-footer {
    text-align: right;
    
    .el-button {
      margin-left: 12px;
    }
  }
}
</style>