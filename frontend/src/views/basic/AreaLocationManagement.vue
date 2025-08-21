<template>
  <div class="area-location-management">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">库区库位管理</h1>
        <p class="page-description">管理库区划分、库位编码、库位属性和启用停用状态</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddArea" :icon="Plus">
          新建库区
        </el-button>
        <el-button type="success" @click="handleAddLocation" :icon="LocationInformation">
          新建库位
        </el-button>
        <el-button type="warning" @click="handleBatchGenerate" :icon="Grid">
          批量生成
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="仓库">
          <el-select
            v-model="searchForm.warehouseId"
            placeholder="请选择仓库"
            clearable
            style="width: 150px"
          >
            <el-option label="主仓库" value="WH001" />
            <el-option label="原料仓库" value="WH002" />
          </el-select>
        </el-form-item>
        <el-form-item label="库区编码">
          <el-input
            v-model="searchForm.areaCode"
            placeholder="请输入库区编码"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="库位编码">
          <el-input
            v-model="searchForm.locationCode"
            placeholder="请输入库位编码"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="库位类型">
          <el-select
            v-model="searchForm.locationType"
            placeholder="请选择库位类型"
            clearable
            style="width: 120px"
          >
            <el-option label="普通库位" value="normal" />
            <el-option label="拣货位" value="picking" />
            <el-option label="收货位" value="receiving" />
            <el-option label="发货位" value="shipping" />
            <el-option label="待检位" value="inspection" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 100px"
          >
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="维护" value="maintenance" />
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

    <!-- 内容区域 -->
    <el-card class="content-card" shadow="never">
      <div class="content-header">
        <div class="view-toggle">
          <el-radio-group v-model="viewMode">
            <el-radio-button label="tree">树形视图</el-radio-button>
            <el-radio-button label="table">表格视图</el-radio-button>
            <el-radio-button label="map">图形视图</el-radio-button>
          </el-radio-group>
        </div>
        <div class="content-tools">
          <el-button type="warning" @click="handleBatchUpdate" :disabled="selectedLocations.length === 0">
            批量操作
          </el-button>
          <el-button type="info" @click="handleExport">
            导出数据
          </el-button>
        </div>
      </div>

      <!-- 树形视图 -->
      <div v-if="viewMode === 'tree'" class="tree-view">
        <el-tree
          :data="treeData"
          :props="treeProps"
          node-key="id"
          default-expand-all
          :expand-on-click-node="false"
          show-checkbox
          @check="handleTreeCheck"
        >
          <template #default="{ node, data }">
            <div class="tree-node">
              <div class="node-content">
                <el-icon v-if="data.type === 'warehouse'" class="node-icon">
                  <Suitcase />
                </el-icon>
                <el-icon v-else-if="data.type === 'area'" class="node-icon">
                  <Grid />
                </el-icon>
                <el-icon v-else class="node-icon">
                  <LocationInformation />
                </el-icon>
                <span class="node-label">{{ data.label }}</span>
                <el-tag
                  v-if="data.status"
                  :type="getStatusTagType(data.status)"
                  size="small"
                  style="margin-left: 8px"
                >
                  {{ getStatusLabel(data.status) }}
                </el-tag>
                <el-tag
                  v-if="data.locationType"
                  :type="getLocationTypeTagType(data.locationType)"
                  size="small"
                  style="margin-left: 8px"
                >
                  {{ getLocationTypeLabel(data.locationType) }}
                </el-tag>
              </div>
              <div class="node-actions">
                <el-button
                  v-if="data.type === 'warehouse'"
                  type="primary"
                  size="small"
                  @click="handleAddAreaToWarehouse(data)"
                >
                  添加库区
                </el-button>
                <el-button
                  v-if="data.type === 'area'"
                  type="success"
                  size="small"
                  @click="handleAddLocationToArea(data)"
                >
                  添加库位
                </el-button>
                <el-button
                  v-if="data.type !== 'warehouse'"
                  type="warning"
                  size="small"
                  @click="handleEditNode(data)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="data.type !== 'warehouse'"
                  type="danger"
                  size="small"
                  @click="handleDeleteNode(data)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </el-tree>
      </div>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'" class="table-view">
        <el-table
          :data="locationData"
          stripe
          style="width: 100%"
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="warehouseName" label="仓库" width="120" />
          <el-table-column prop="areaCode" label="库区编码" width="120" />
          <el-table-column prop="areaName" label="库区名称" width="150" />
          <el-table-column prop="locationCode" label="库位编码" width="120" />
          <el-table-column prop="locationName" label="库位名称" width="150" />
          <el-table-column prop="locationType" label="库位类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getLocationTypeTagType(row.locationType)" size="small">
                {{ getLocationTypeLabel(row.locationType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="capacity" label="容量(m³)" width="100" />
          <el-table-column prop="maxWeight" label="最大承重(kg)" width="120" />
          <el-table-column prop="currentStock" label="当前库存" width="100" />
          <el-table-column prop="utilizationRate" label="利用率" width="100">
            <template #default="{ row }">
              <el-progress
                :percentage="row.utilizationRate"
                :stroke-width="12"
                :color="getUtilizationColor(row.utilizationRate)"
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
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="handleEditLocation(row)"
                :icon="Edit"
              >
                编辑
              </el-button>
              <el-button
                type="success"
                size="small"
                @click="handleViewLocation(row)"
                :icon="View"
              >
                详情
              </el-button>
              <el-dropdown>
                <el-button type="info" size="small">
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="handleToggleStatus(row)">
                      {{ row.status === 'active' ? '禁用' : '启用' }}
                    </el-dropdown-item>
                    <el-dropdown-item @click="handleMaintenance(row)">
                      设为维护
                    </el-dropdown-item>
                    <el-dropdown-item @click="handleClearLocation(row)" divided>
                      清空库位
                    </el-dropdown-item>
                    <el-dropdown-item @click="handleDeleteLocation(row)">
                      删除库位
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :page-sizes="[20, 50, 100, 200]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 图形视图 -->
      <div v-if="viewMode === 'map'" class="map-view">
        <div class="map-container">
          <div class="warehouse-layout">
            <div class="layout-header">
              <h3>仓库布局图</h3>
              <div class="layout-controls">
                <el-select v-model="selectedWarehouse" placeholder="选择仓库" style="width: 150px">
                  <el-option label="主仓库" value="WH001" />
                  <el-option label="原料仓库" value="WH002" />
                </el-select>
                <el-button-group style="margin-left: 12px">
                  <el-button @click="zoomIn">放大</el-button>
                  <el-button @click="zoomOut">缩小</el-button>
                  <el-button @click="resetZoom">重置</el-button>
                </el-button-group>
              </div>
            </div>
            <div class="layout-content" ref="layoutRef">
              <div class="area-grid">
                <div
                  v-for="area in warehouseAreas"
                  :key="area.id"
                  class="area-section"
                  :style="{ gridArea: area.gridArea }"
                >
                  <div class="area-header">
                    <span class="area-title">{{ area.name }}</span>
                    <el-tag size="small">{{ area.locationCount }}个库位</el-tag>
                  </div>
                  <div class="location-grid">
                    <div
                      v-for="location in area.locations"
                      :key="location.id"
                      class="location-cell"
                      :class="{
                        'location-occupied': location.utilizationRate > 0,
                        'location-full': location.utilizationRate >= 90,
                        'location-disabled': location.status === 'disabled'
                      }"
                      @click="handleLocationClick(location)"
                    >
                      <div class="location-info">
                        <div class="location-code">{{ location.code }}</div>
                        <div class="location-rate">{{ location.utilizationRate }}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="layout-legend">
              <div class="legend-item">
                <div class="legend-color empty"></div>
                <span>空库位</span>
              </div>
              <div class="legend-item">
                <div class="legend-color occupied"></div>
                <span>有货</span>
              </div>
              <div class="legend-item">
                <div class="legend-color full"></div>
                <span>满库位</span>
              </div>
              <div class="legend-item">
                <div class="legend-color disabled"></div>
                <span>禁用</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 库区编辑对话框 -->
    <el-dialog
      v-model="areaDialogVisible"
      :title="areaDialogTitle"
      width="60%"
      :close-on-click-modal="false"
    >
      <el-form
        ref="areaFormRef"
        :model="areaForm"
        :rules="areaRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属仓库" prop="warehouseId">
              <el-select v-model="areaForm.warehouseId" style="width: 100%" :disabled="!!areaForm.id">
                <el-option label="主仓库" value="WH001" />
                <el-option label="原料仓库" value="WH002" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库区编码" prop="areaCode">
              <el-input
                v-model="areaForm.areaCode"
                placeholder="请输入库区编码"
                :disabled="!!areaForm.id"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库区名称" prop="areaName">
              <el-input
                v-model="areaForm.areaName"
                placeholder="请输入库区名称"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库区类型" prop="areaType">
              <el-select v-model="areaForm.areaType" style="width: 100%">
                <el-option label="存储区" value="storage" />
                <el-option label="拣货区" value="picking" />
                <el-option label="收货区" value="receiving" />
                <el-option label="发货区" value="shipping" />
                <el-option label="暂存区" value="temporary" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="面积(㎡)">
              <el-input-number
                v-model="areaForm.area"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="容量(m³)">
              <el-input-number
                v-model="areaForm.capacity"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="描述">
          <el-input
            v-model="areaForm.description"
            type="textarea"
            placeholder="请输入库区描述"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="areaDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveArea">
            {{ areaForm.id ? '更新' : '保存' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 库位编辑对话框 -->
    <el-dialog
      v-model="locationDialogVisible"
      :title="locationDialogTitle"
      width="70%"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="locationActiveTab">
        <el-tab-pane label="基本信息" name="basic">
          <el-form
            ref="locationFormRef"
            :model="locationForm"
            :rules="locationRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="所属库区" prop="areaId">
                  <el-cascader
                    v-model="locationForm.areaPath"
                    :options="areaCascaderOptions"
                    :props="{ value: 'id', label: 'name', children: 'areas' }"
                    placeholder="请选择库区"
                    style="width: 100%"
                    :disabled="!!locationForm.id"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="库位编码" prop="locationCode">
                  <el-input
                    v-model="locationForm.locationCode"
                    placeholder="请输入库位编码"
                    :disabled="!!locationForm.id"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="库位名称" prop="locationName">
                  <el-input
                    v-model="locationForm.locationName"
                    placeholder="请输入库位名称"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="库位类型" prop="locationType">
                  <el-select v-model="locationForm.locationType" style="width: 100%">
                    <el-option label="普通库位" value="normal" />
                    <el-option label="拣货位" value="picking" />
                    <el-option label="收货位" value="receiving" />
                    <el-option label="发货位" value="shipping" />
                    <el-option label="待检位" value="inspection" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="容量(m³)" prop="capacity">
                  <el-input-number
                    v-model="locationForm.capacity"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最大承重(kg)" prop="maxWeight">
                  <el-input-number
                    v-model="locationForm.maxWeight"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="长(cm)">
                  <el-input-number
                    v-model="locationForm.length"
                    :min="0"
                    :precision="0"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="宽(cm)">
                  <el-input-number
                    v-model="locationForm.width"
                    :min="0"
                    :precision="0"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="高(cm)">
                  <el-input-number
                    v-model="locationForm.height"
                    :min="0"
                    :precision="0"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="备注">
              <el-input
                v-model="locationForm.remark"
                type="textarea"
                placeholder="请输入备注信息"
                :rows="3"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="属性配置" name="attributes">
          <el-form label-width="120px">
            <el-form-item label="混放设置">
              <el-checkbox-group v-model="locationForm.attributes.mixedStorage">
                <el-checkbox label="允许不同物料混放">允许不同物料混放</el-checkbox>
                <el-checkbox label="允许不同批次混放">允许不同批次混放</el-checkbox>
                <el-checkbox label="允许不同供应商混放">允许不同供应商混放</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="特殊属性">
              <el-checkbox-group v-model="locationForm.attributes.specialAttributes">
                <el-checkbox label="冷藏库位">冷藏库位</el-checkbox>
                <el-checkbox label="危险品库位">危险品库位</el-checkbox>
                <el-checkbox label="贵重物品库位">贵重物品库位</el-checkbox>
                <el-checkbox label="临时库位">临时库位</el-checkbox>
                <el-checkbox label="隔离库位">隔离库位</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="优先级">
              <el-rate
                v-model="locationForm.attributes.priority"
                :max="5"
                show-text
                :texts="['最低', '较低', '一般', '较高', '最高']"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="locationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveLocation">
            {{ locationForm.id ? '更新' : '保存' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批量生成对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批量生成库位"
      width="50%"
      :close-on-click-modal="false"
    >
      <el-form
        ref="batchFormRef"
        :model="batchForm"
        :rules="batchRules"
        label-width="120px"
      >
        <el-form-item label="生成规则" prop="rule">
          <el-select v-model="batchForm.rule" style="width: 100%">
            <el-option label="按行列生成" value="grid" />
            <el-option label="按编码规则生成" value="code" />
          </el-select>
        </el-form-item>
        <template v-if="batchForm.rule === 'grid'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="行数" prop="rows">
                <el-input-number
                  v-model="batchForm.rows"
                  :min="1"
                  :max="50"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="列数" prop="columns">
                <el-input-number
                  v-model="batchForm.columns"
                  :min="1"
                  :max="50"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="编码前缀" prop="prefix">
            <el-input
              v-model="batchForm.prefix"
              placeholder="例如：A01-"
              style="width: 200px"
            />
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="起始编码" prop="startCode">
            <el-input
              v-model="batchForm.startCode"
              placeholder="例如：A01-001"
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="结束编码" prop="endCode">
            <el-input
              v-model="batchForm.endCode"
              placeholder="例如：A01-100"
              style="width: 200px"
            />
          </el-form-item>
        </template>
        <el-form-item label="库位类型" prop="locationType">
          <el-select v-model="batchForm.locationType" style="width: 200px">
            <el-option label="普通库位" value="normal" />
            <el-option label="拣货位" value="picking" />
            <el-option label="收货位" value="receiving" />
            <el-option label="发货位" value="shipping" />
            <el-option label="待检位" value="inspection" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="batchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleBatchGenerate">
            生成库位
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import {
  Plus,
  Search,
  Refresh,
  Edit,
  Delete,
  View,
  Grid,
  LocationInformation,
  Setting,
  Suitcase,
  User,
  ArrowDown
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  warehouseId: '',
  areaCode: '',
  locationCode: '',
  locationType: '',
  status: ''
})

// 分页配置
const pagination = reactive({
  current: 1,
  size: 20
})

// 数据变量
const total = ref(0)
const loading = ref(false)
const selectedLocations = ref([])
const viewMode = ref('tree')
const selectedWarehouse = ref('WH001')

// 树形数据
const treeData = ref([])
const treeProps = {
  children: 'children',
  label: 'label'
}

// 表格数据
const locationData = ref([])

// 仓库区域数据
const warehouseAreas = ref([])

// 对话框状态
const areaDialogVisible = ref(false)
const locationDialogVisible = ref(false)
const batchDialogVisible = ref(false)
const areaDialogTitle = ref('')
const locationDialogTitle = ref('')
const locationActiveTab = ref('basic')

// 表单数据
const areaForm = reactive({
  id: '',
  warehouseId: '',
  areaCode: '',
  areaName: '',
  areaType: '',
  area: 0,
  capacity: 0,
  description: ''
})

const locationForm = reactive({
  id: '',
  areaPath: [],
  locationCode: '',
  locationName: '',
  locationType: '',
  capacity: 0,
  maxWeight: 0,
  length: 0,
  width: 0,
  height: 0,
  remark: '',
  attributes: {
    mixedStorage: [],
    specialAttributes: [],
    priority: 3
  }
})

const batchForm = reactive({
  rule: 'grid',
  rows: 5,
  columns: 10,
  prefix: '',
  startCode: '',
  endCode: '',
  locationType: 'normal'
})

// 级联选择器选项
const areaCascaderOptions = ref([])

// 表单验证规则
const areaRules = {
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  areaCode: [{ required: true, message: '请输入库区编码', trigger: 'blur' }],
  areaName: [{ required: true, message: '请输入库区名称', trigger: 'blur' }],
  areaType: [{ required: true, message: '请选择库区类型', trigger: 'change' }]
}

const locationRules = {
  areaPath: [{ required: true, message: '请选择库区', trigger: 'change' }],
  locationCode: [{ required: true, message: '请输入库位编码', trigger: 'blur' }],
  locationName: [{ required: true, message: '请输入库位名称', trigger: 'blur' }],
  locationType: [{ required: true, message: '请选择库位类型', trigger: 'change' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }],
  maxWeight: [{ required: true, message: '请输入最大承重', trigger: 'blur' }]
}

const batchRules = {
  rule: [{ required: true, message: '请选择生成规则', trigger: 'change' }],
  rows: [{ required: true, message: '请输入行数', trigger: 'blur' }],
  columns: [{ required: true, message: '请输入列数', trigger: 'blur' }],
  locationType: [{ required: true, message: '请选择库位类型', trigger: 'change' }]
}

// 表单引用
const areaFormRef = ref<FormInstance>()
const locationFormRef = ref<FormInstance>()
const batchFormRef = ref<FormInstance>()
const layoutRef = ref()

// 辅助函数
const getStatusLabel = (status: string) => {
  const statusMap = {
    active: '启用',
    disabled: '禁用',
    maintenance: '维护'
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

const getLocationTypeLabel = (type: string) => {
  const typeMap = {
    normal: '普通库位',
    picking: '拣货位',
    receiving: '收货位',
    shipping: '发货位',
    inspection: '待检位'
  }
  return typeMap[type] || type
}

const getLocationTypeTagType = (type: string) => {
  const typeMap = {
    normal: '',
    picking: 'success',
    receiving: 'primary',
    shipping: 'warning',
    inspection: 'danger'
  }
  return typeMap[type] || 'default'
}

const getUtilizationColor = (rate: number) => {
  if (rate < 30) return '#67c23a'
  if (rate < 70) return '#e6a23c'
  return '#f56c6c'
}

// 数据加载
const loadTreeData = async () => {
  try {
    const mockTreeData = [
      {
        id: 'WH001',
        label: '主仓库 (WH001)',
        type: 'warehouse',
        status: 'active',
        children: [
          {
            id: 'A01',
            label: '存储区A (A01)',
            type: 'area',
            status: 'active',
            children: [
              {
                id: 'A01-001',
                label: '库位A01-001',
                type: 'location',
                status: 'active',
                locationType: 'normal'
              },
              {
                id: 'A01-002',
                label: '库位A01-002',
                type: 'location',
                status: 'active',
                locationType: 'normal'
              }
            ]
          },
          {
            id: 'B01',
            label: '拣货区B (B01)',
            type: 'area',
            status: 'active',
            children: [
              {
                id: 'B01-001',
                label: '库位B01-001',
                type: 'location',
                status: 'active',
                locationType: 'picking'
              }
            ]
          }
        ]
      }
    ]
    
    treeData.value = mockTreeData
  } catch (error) {
    ElMessage.error('加载树形数据失败')
  }
}

const loadLocationData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    
    const mockData = [
      {
        id: '1',
        warehouseName: '主仓库',
        areaCode: 'A01',
        areaName: '存储区A',
        locationCode: 'A01-001',
        locationName: '库位A01-001',
        locationType: 'normal',
        capacity: 10.5,
        maxWeight: 2000,
        currentStock: 8,
        utilizationRate: 76,
        status: 'active'
      },
      {
        id: '2',
        warehouseName: '主仓库',
        areaCode: 'A01',
        areaName: '存储区A',
        locationCode: 'A01-002',
        locationName: '库位A01-002',
        locationType: 'normal',
        capacity: 10.5,
        maxWeight: 2000,
        currentStock: 0,
        utilizationRate: 0,
        status: 'active'
      },
      {
        id: '3',
        warehouseName: '主仓库',
        areaCode: 'B01',
        areaName: '拣货区B',
        locationCode: 'B01-001',
        locationName: '库位B01-001',
        locationType: 'picking',
        capacity: 5.0,
        maxWeight: 500,
        currentStock: 2,
        utilizationRate: 40,
        status: 'active'
      }
    ]
    
    locationData.value = mockData
    total.value = mockData.length
  } catch (error) {
    ElMessage.error('加载库位数据失败')
  } finally {
    loading.value = false
  }
}

const loadWarehouseAreas = async () => {
  try {
    const mockAreas = [
      {
        id: 'A01',
        name: '存储区A',
        gridArea: '1 / 1 / 6 / 6',
        locationCount: 25,
        locations: Array.from({ length: 25 }, (_, i) => ({
          id: `A01-${String(i + 1).padStart(3, '0')}`,
          code: `A01-${String(i + 1).padStart(3, '0')}`,
          utilizationRate: Math.floor(Math.random() * 100),
          status: Math.random() > 0.1 ? 'active' : 'disabled'
        }))
      },
      {
        id: 'B01',
        name: '拣货区B',
        gridArea: '1 / 7 / 4 / 10',
        locationCount: 9,
        locations: Array.from({ length: 9 }, (_, i) => ({
          id: `B01-${String(i + 1).padStart(3, '0')}`,
          code: `B01-${String(i + 1).padStart(3, '0')}`,
          utilizationRate: Math.floor(Math.random() * 100),
          status: 'active'
        }))
      }
    ]
    
    warehouseAreas.value = mockAreas
  } catch (error) {
    ElMessage.error('加载仓库布局数据失败')
  }
}

// 事件处理
const handleSearch = () => {
  pagination.current = 1
  if (viewMode.value === 'table') {
    loadLocationData()
  } else {
    loadTreeData()
  }
}

const handleReset = () => {
  Object.assign(searchForm, {
    warehouseId: '',
    areaCode: '',
    locationCode: '',
    locationType: '',
    status: ''
  })
  handleSearch()
}

const handleAddArea = () => {
  areaDialogTitle.value = '新建库区'
  resetAreaForm()
  areaDialogVisible.value = true
}

const handleAddLocation = () => {
  locationDialogTitle.value = '新建库位'
  resetLocationForm()
  locationDialogVisible.value = true
}

const handleAddAreaToWarehouse = (warehouse: any) => {
  areaDialogTitle.value = '新建库区'
  resetAreaForm()
  areaForm.warehouseId = warehouse.id
  areaDialogVisible.value = true
}

const handleAddLocationToArea = (area: any) => {
  locationDialogTitle.value = '新建库位'
  resetLocationForm()
  locationDialogVisible.value = true
}

const handleEditNode = (node: any) => {
  if (node.type === 'area') {
    areaDialogTitle.value = '编辑库区'
    Object.assign(areaForm, node)
    areaDialogVisible.value = true
  } else if (node.type === 'location') {
    locationDialogTitle.value = '编辑库位'
    Object.assign(locationForm, node)
    locationDialogVisible.value = true
  }
}

const handleDeleteNode = async (node: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除${node.type === 'area' ? '库区' : '库位'}"${node.label}"吗？`,
      '删除确认',
      { type: 'warning' }
    )
    
    ElMessage.success('删除成功')
    loadTreeData()
  } catch (error) {
    // 用户取消
  }
}

const handleEditLocation = (row: any) => {
  locationDialogTitle.value = '编辑库位'
  Object.assign(locationForm, row)
  locationDialogVisible.value = true
}

const handleViewLocation = (row: any) => {
  ElMessage.info('查看库位详情功能开发中')
}

const handleToggleStatus = (row: any) => {
  const newStatus = row.status === 'active' ? 'disabled' : 'active'
  ElMessage.success(`库位状态已更新为${getStatusLabel(newStatus)}`)
  loadLocationData()
}

const handleMaintenance = (row: any) => {
  ElMessage.success('库位已设为维护状态')
  loadLocationData()
}

const handleClearLocation = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要清空库位"${row.locationCode}"吗？此操作将移除库位中的所有货物。`,
      '清空确认',
      { type: 'warning' }
    )
    
    ElMessage.success('库位已清空')
    loadLocationData()
  } catch (error) {
    // 用户取消
  }
}

const handleDeleteLocation = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除库位"${row.locationCode}"吗？`,
      '删除确认',
      { type: 'warning' }
    )
    
    ElMessage.success('删除成功')
    loadLocationData()
  } catch (error) {
    // 用户取消
  }
}

const handleLocationClick = (location: any) => {
  ElMessage.info(`点击了库位 ${location.code}`)
}

const handleBatchUpdate = () => {
  ElMessage.info('批量操作功能开发中')
}

const handleExport = () => {
  ElMessage.info('导出数据功能开发中')
}

const zoomIn = () => {
  const element = layoutRef.value
  if (element) {
    const currentScale = element.style.transform.match(/scale\(([^)]+)\)/)
    const scale = currentScale ? parseFloat(currentScale[1]) * 1.2 : 1.2
    element.style.transform = `scale(${Math.min(scale, 3)})`
  }
}

const zoomOut = () => {
  const element = layoutRef.value
  if (element) {
    const currentScale = element.style.transform.match(/scale\(([^)]+)\)/)
    const scale = currentScale ? parseFloat(currentScale[1]) / 1.2 : 0.8
    element.style.transform = `scale(${Math.max(scale, 0.5)})`
  }
}

const resetZoom = () => {
  const element = layoutRef.value
  if (element) {
    element.style.transform = 'scale(1)'
  }
}

// 表单处理
const resetAreaForm = () => {
  Object.assign(areaForm, {
    id: '',
    warehouseId: '',
    areaCode: '',
    areaName: '',
    areaType: '',
    area: 0,
    capacity: 0,
    description: ''
  })
}

const resetLocationForm = () => {
  Object.assign(locationForm, {
    id: '',
    areaPath: [],
    locationCode: '',
    locationName: '',
    locationType: '',
    capacity: 0,
    maxWeight: 0,
    length: 0,
    width: 0,
    height: 0,
    remark: '',
    attributes: {
      mixedStorage: [],
      specialAttributes: [],
      priority: 3
    }
  })
}

const handleSaveArea = async () => {
  try {
    await areaFormRef.value?.validate()
    ElMessage.success(areaForm.id ? '更新成功' : '保存成功')
    areaDialogVisible.value = false
    loadTreeData()
    loadLocationData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleSaveLocation = async () => {
  try {
    await locationFormRef.value?.validate()
    ElMessage.success(locationForm.id ? '更新成功' : '保存成功')
    locationDialogVisible.value = false
    loadTreeData()
    loadLocationData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleBatchGenerate = async () => {
  try {
    await batchFormRef.value?.validate()
    
    let count = 0
    if (batchForm.rule === 'grid') {
      count = batchForm.rows * batchForm.columns
    } else {
      // 根据编码范围计算数量
      count = 100 // 示例数量
    }
    
    ElMessage.success(`成功生成 ${count} 个库位`)
    batchDialogVisible.value = false
    loadTreeData()
    loadLocationData()
  } catch (error) {
    ElMessage.error('生成失败')
  }
}

// 其他处理函数
const handleTreeCheck = (data: any, checked: any) => {
  // 处理树形节点选择
}

const handleSelectionChange = (selection: any[]) => {
  selectedLocations.value = selection
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  loadLocationData()
}

const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadLocationData()
}

// 页面初始化
onMounted(() => {
  loadTreeData()
  loadLocationData()
  loadWarehouseAreas()
})
</script>

<style scoped lang="scss">
.area-location-management {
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
  
  .search-card,
  .content-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .content-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .content-tools {
      .el-button {
        margin-left: 8px;
      }
    }
  }
  
  .tree-view {
    .tree-node {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      padding-right: 20px;
      
      .node-content {
        display: flex;
        align-items: center;
        flex: 1;
        
        .node-icon {
          margin-right: 8px;
        }
        
        .node-label {
          margin-right: 12px;
        }
      }
      
      .node-actions {
        .el-button {
          margin-left: 4px;
        }
      }
    }
  }
  
  .table-view {
    .pagination-container {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  }
  
  .map-view {
    .map-container {
      border: 1px solid #e4e7ed;
      border-radius: 8px;
      overflow: hidden;
      
      .warehouse-layout {
        .layout-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background-color: #f5f7fa;
          border-bottom: 1px solid #e4e7ed;
          
          h3 {
            margin: 0;
            color: #303133;
          }
          
          .layout-controls {
            display: flex;
            align-items: center;
          }
        }
        
        .layout-content {
          padding: 20px;
          background-color: #fff;
          overflow: auto;
          height: 500px;
          transform-origin: top left;
          transition: transform 0.3s ease;
          
          .area-grid {
            display: grid;
            grid-template-columns: repeat(10, 1fr);
            grid-template-rows: repeat(8, 1fr);
            gap: 16px;
            min-width: 800px;
            min-height: 600px;
            
            .area-section {
              border: 2px solid #409eff;
              border-radius: 8px;
              padding: 12px;
              background-color: #f0f9ff;
              
              .area-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
                
                .area-title {
                  font-weight: 600;
                  color: #303133;
                }
              }
              
              .location-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 4px;
                
                .location-cell {
                  border: 1px solid #dcdfe6;
                  border-radius: 4px;
                  padding: 4px;
                  background-color: #fff;
                  cursor: pointer;
                  transition: all 0.2s ease;
                  min-height: 40px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  
                  &:hover {
                    border-color: #409eff;
                    box-shadow: 0 2px 4px rgba(64, 158, 255, 0.3);
                  }
                  
                  &.location-occupied {
                    background-color: #e6f7ff;
                    border-color: #91d5ff;
                  }
                  
                  &.location-full {
                    background-color: #fff2e8;
                    border-color: #ffb84d;
                  }
                  
                  &.location-disabled {
                    background-color: #f5f5f5;
                    border-color: #d9d9d9;
                    cursor: not-allowed;
                    opacity: 0.6;
                  }
                  
                  .location-info {
                    text-align: center;
                    font-size: 10px;
                    
                    .location-code {
                      font-weight: 600;
                      margin-bottom: 2px;
                    }
                    
                    .location-rate {
                      color: #666;
                    }
                  }
                }
              }
            }
          }
        }
        
        .layout-legend {
          display: flex;
          gap: 20px;
          padding: 12px 20px;
          background-color: #f5f7fa;
          border-top: 1px solid #e4e7ed;
          
          .legend-item {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            color: #666;
            
            .legend-color {
              width: 16px;
              height: 16px;
              border-radius: 2px;
              border: 1px solid #dcdfe6;
              
              &.empty {
                background-color: #fff;
              }
              
              &.occupied {
                background-color: #e6f7ff;
                border-color: #91d5ff;
              }
              
              &.full {
                background-color: #fff2e8;
                border-color: #ffb84d;
              }
              
              &.disabled {
                background-color: #f5f5f5;
                border-color: #d9d9d9;
              }
            }
          }
        }
      }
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