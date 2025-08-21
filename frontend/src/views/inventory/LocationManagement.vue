<template>
  <div class="location-management-container">
    <!-- 仓库库位总览 -->
    <el-card class="overview-card">
      <div class="overview-header">
        <h4>仓库库位总览</h4>
        <div class="header-actions">
          <el-button type="primary" @click="locationDialogVisible = true" :icon="Plus">
            新增库位
          </el-button>
          <el-button type="success" @click="handleBatchOperation" :icon="Operation">
            批量操作
          </el-button>
        </div>
      </div>

      <!-- 库位统计 -->
      <div class="location-statistics">
        <el-row :gutter="20">
          <el-col :span="6" v-for="stat in locationStatistics" :key="stat.type">
            <div class="stat-item" :class="`stat-${stat.type}`">
              <div class="stat-icon">
                <el-icon :size="24">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-usage" v-if="stat.usage">
                  <el-progress :percentage="stat.usage" :status="getUsageStatus(stat.usage)" />
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 仓库选择和筛选 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true" class="filter-form">
        <el-form-item label="仓库选择">
          <el-select v-model="filterForm.warehouseId" placeholder="请选择仓库" @change="handleWarehouseChange" style="width: 200px">
            <el-option label="全部仓库" value="" />
            <el-option label="主仓库" value="1" />
            <el-option label="原料仓" value="2" />
            <el-option label="成品仓" value="3" />
            <el-option label="备件仓" value="4" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库区筛选">
          <el-select v-model="filterForm.areaCode" placeholder="全部库区" clearable style="width: 150px">
            <el-option v-for="area in availableAreas" :key="area" :label="`${area}区`" :value="area" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库位状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="正常" value="normal" />
            <el-option label="占用" value="occupied" />
            <el-option label="预留" value="reserved" />
            <el-option label="锁定" value="locked" />
            <el-option label="维护" value="maintenance" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库位编码">
          <el-input v-model="filterForm.locationCode" placeholder="请输入库位编码" clearable style="width: 180px" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">查询</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
          <el-button type="info" @click="viewMode = viewMode === 'table' ? 'visual' : 'table'" :icon="Grid">
            {{ viewMode === 'table' ? '可视化视图' : '表格视图' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格视图 -->
    <el-card v-if="viewMode === 'table'" class="table-card">
      <div class="table-header">
        <h4>库位列表</h4>
        <div class="table-actions">
          <el-button @click="handleExport" :icon="Download">导出</el-button>
          <el-button type="warning" @click="handleOptimize" :icon="MagicStick">
            库位优化建议
          </el-button>
        </div>
      </div>

      <el-table 
        :data="filteredLocations" 
        v-loading="loading" 
        border 
        stripe
        @selection-change="handleSelectionChange"
        :row-class-name="getRowClassName"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="locationCode" label="库位编码" width="140" fixed="left" />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        <el-table-column prop="areaCode" label="库区" width="80" align="center" />
        <el-table-column prop="type" label="库位类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="规格尺寸" width="140">
          <template #default="{ row }">
            {{ row.length }}×{{ row.width }}×{{ row.height }}cm
          </template>
        </el-table-column>
        
        <el-table-column prop="maxWeight" label="最大承重(kg)" width="120" align="right" />
        
        <el-table-column prop="currentMaterial" label="当前存储" min-width="180">
          <template #default="{ row }">
            <div v-if="row.currentMaterial">
              <div class="material-info">
                <span class="material-code">{{ row.currentMaterial.code }}</span>
                <span class="material-name">{{ row.currentMaterial.name }}</span>
              </div>
              <div class="quantity-info">
                数量：{{ row.currentMaterial.quantity }}
              </div>
            </div>
            <span v-else class="empty-location">空库位</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="utilizationRate" label="利用率" width="120" align="center">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.utilizationRate" 
              :status="getUsageStatus(row.utilizationRate)"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="lastUpdateTime" label="最后更新" width="160" />
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditLocation(row)">编辑</el-button>
            <el-button type="info" link @click="handleViewHistory(row)">履历</el-button>
            <el-button type="warning" link @click="handleAdjustLocation(row)">调整</el-button>
            <el-dropdown>
              <el-button type="info" link>
                更多<el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLockLocation(row)">锁定</el-dropdown-item>
                  <el-dropdown-item @click="handleReserveLocation(row)">预留</el-dropdown-item>
                  <el-dropdown-item @click="handleMaintenance(row)" divided>维护</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100, 200]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 可视化视图 -->
    <el-card v-else class="visual-card">
      <div class="visual-header">
        <h4>库位可视化布局</h4>
        <div class="visual-controls">
          <el-radio-group v-model="visualLevel" @change="handleLevelChange">
            <el-radio-button label="warehouse">仓库</el-radio-button>
            <el-radio-button label="area">库区</el-radio-button>
            <el-radio-button label="location">库位</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <div class="warehouse-layout">
        <div v-if="visualLevel === 'warehouse'" class="warehouse-grid">
          <div 
            v-for="warehouse in warehouses" 
            :key="warehouse.id"
            class="warehouse-item"
            @click="selectWarehouse(warehouse)"
          >
            <div class="warehouse-header">
              <h5>{{ warehouse.name }}</h5>
              <el-progress :percentage="warehouse.usage" />
            </div>
            <div class="warehouse-stats">
              <div class="stat">总库位：{{ warehouse.totalLocations }}</div>
              <div class="stat">已占用：{{ warehouse.occupiedLocations }}</div>
            </div>
          </div>
        </div>

        <div v-else-if="visualLevel === 'area'" class="area-grid">
          <div 
            v-for="area in currentWarehouseAreas" 
            :key="area.code"
            class="area-item"
            :class="getAreaClass(area)"
            @click="selectArea(area)"
          >
            <div class="area-header">
              <h6>{{ area.code }}区</h6>
              <span class="area-type">{{ area.type }}</span>
            </div>
            <div class="area-progress">
              <el-progress :percentage="area.usage" />
            </div>
            <div class="area-stats">
              {{ area.occupiedCount }}/{{ area.totalCount }}
            </div>
          </div>
        </div>

        <div v-else class="location-grid">
          <div 
            v-for="location in currentAreaLocations" 
            :key="location.locationCode"
            class="location-item"
            :class="getLocationClass(location)"
            @click="handleLocationClick(location)"
          >
            <div class="location-code">{{ location.locationCode }}</div>
            <div class="location-content">
              <div v-if="location.currentMaterial" class="material-short">
                {{ location.currentMaterial.code }}
              </div>
              <div v-else class="empty-slot">空</div>
            </div>
            <div class="location-status">
              {{ getStatusName(location.status) }}
            </div>
          </div>
        </div>
      </div>

      <!-- 图例 -->
      <div class="legend">
        <div class="legend-item">
          <div class="legend-color normal"></div>
          <span>正常</span>
        </div>
        <div class="legend-item">
          <div class="legend-color occupied"></div>
          <span>占用</span>
        </div>
        <div class="legend-item">
          <div class="legend-color reserved"></div>
          <span>预留</span>
        </div>
        <div class="legend-item">
          <div class="legend-color locked"></div>
          <span>锁定</span>
        </div>
        <div class="legend-item">
          <div class="legend-color maintenance"></div>
          <span>维护</span>
        </div>
      </div>
    </el-card>

    <!-- 库位编辑对话框 -->
    <el-dialog v-model="locationDialogVisible" :title="isEditMode ? '编辑库位' : '新增库位'" width="600px">
      <el-form :model="locationForm" :rules="locationRules" ref="locationFormRef" label-width="100px">
        <el-form-item label="仓库" prop="warehouseId">
          <el-select v-model="locationForm.warehouseId" placeholder="请选择仓库" style="width: 100%">
            <el-option label="主仓库" value="1" />
            <el-option label="原料仓" value="2" />
            <el-option label="成品仓" value="3" />
            <el-option label="备件仓" value="4" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库区" prop="areaCode">
          <el-select v-model="locationForm.areaCode" placeholder="请选择库区" style="width: 100%">
            <el-option v-for="area in ['A', 'B', 'C', 'D', 'E']" :key="area" :label="`${area}区`" :value="area" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库位编码" prop="locationCode">
          <el-input 
            v-model="locationForm.locationCode" 
            placeholder="格式：A01-01-01"
            :disabled="isEditMode"
          />
        </el-form-item>
        
        <el-form-item label="库位类型" prop="type">
          <el-select v-model="locationForm.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="普通库位" value="normal" />
            <el-option label="托盘库位" value="pallet" />
            <el-option label="货架库位" value="shelf" />
            <el-option label="地堆库位" value="floor" />
            <el-option label="特殊库位" value="special" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="规格尺寸">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-input-number v-model="locationForm.length" :min="0" controls-position="right" placeholder="长(cm)" />
            </el-col>
            <el-col :span="8">
              <el-input-number v-model="locationForm.width" :min="0" controls-position="right" placeholder="宽(cm)" />
            </el-col>
            <el-col :span="8">
              <el-input-number v-model="locationForm.height" :min="0" controls-position="right" placeholder="高(cm)" />
            </el-col>
          </el-row>
        </el-form-item>
        
        <el-form-item label="最大承重" prop="maxWeight">
          <el-input-number 
            v-model="locationForm.maxWeight" 
            :min="0" 
            controls-position="right"
            placeholder="公斤"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input 
            type="textarea" 
            v-model="locationForm.remark" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="locationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveLocation" :loading="saveLoading">
          {{ isEditMode ? '更新' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 库位详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="库位详情" width="800px">
      <div v-if="currentLocation">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="库位编码">{{ currentLocation.locationCode }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ currentLocation.warehouseName }}</el-descriptions-item>
          <el-descriptions-item label="库区">{{ currentLocation.areaCode }}区</el-descriptions-item>
          <el-descriptions-item label="库位类型">{{ getTypeName(currentLocation.type) }}</el-descriptions-item>
          <el-descriptions-item label="规格尺寸">
            {{ currentLocation.length }}×{{ currentLocation.width }}×{{ currentLocation.height }}cm
          </el-descriptions-item>
          <el-descriptions-item label="最大承重">{{ currentLocation.maxWeight }}kg</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusTagType(currentLocation.status)">
              {{ getStatusName(currentLocation.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="利用率">
            <el-progress :percentage="currentLocation.utilizationRate" />
          </el-descriptions-item>
          <el-descriptions-item label="最后更新">{{ currentLocation.lastUpdateTime }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="currentLocation.currentMaterial" class="material-detail">
          <h5>当前存储物料</h5>
          <el-table :data="[currentLocation.currentMaterial]" border>
            <el-table-column prop="code" label="物料编码" />
            <el-table-column prop="name" label="物料名称" />
            <el-table-column prop="quantity" label="数量" />
            <el-table-column prop="batchNo" label="批次号" />
            <el-table-column prop="inboundTime" label="入库时间" />
          </el-table>
        </div>

        <div class="location-history">
          <h5>操作历史</h5>
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in locationHistory"
              :key="index"
              :timestamp="record.time"
              placement="top"
            >
              <div>
                <strong>{{ record.operation }}</strong>
                <p>{{ record.description }}</p>
                <small>操作人：{{ record.operator }}</small>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Operation,
  Search,
  Refresh,
  Grid,
  Download,
  MagicStick,
  ArrowDown,
  Histogram,
  Location,
  Lock,
  Warning
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const viewMode = ref<'table' | 'visual'>('table')
const visualLevel = ref('warehouse')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const locationDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEditMode = ref(false)
const currentLocation = ref<any>(null)
const selectedLocations = ref<any[]>([])

const locationFormRef = ref()

// 筛选表单
const filterForm = reactive({
  warehouseId: '',
  areaCode: '',
  status: '',
  locationCode: ''
})

// 库位表单
const locationForm = reactive({
  warehouseId: '',
  areaCode: '',
  locationCode: '',
  type: '',
  length: 100,
  width: 80,
  height: 200,
  maxWeight: 1000,
  remark: ''
})

const locationRules = {
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  areaCode: [{ required: true, message: '请选择库区', trigger: 'change' }],
  locationCode: [{ required: true, message: '请输入库位编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择库位类型', trigger: 'change' }],
  maxWeight: [{ required: true, message: '请输入最大承重', trigger: 'blur' }]
}

// 统计数据
const locationStatistics = ref([
  {
    type: 'total',
    label: '总库位数',
    value: '2,486',
    icon: 'Histogram',
    usage: null
  },
  {
    type: 'occupied',
    label: '已占用',
    value: '1,856',
    icon: 'Location',
    usage: 75
  },
  {
    type: 'reserved',
    label: '预留库位',
    value: '128',
    icon: 'Lock',
    usage: 5
  },
  {
    type: 'maintenance',
    label: '维护中',
    value: '32',
    icon: 'Warning',
    usage: 1
  }
])

// 仓库数据
const warehouses = ref([
  {
    id: '1',
    name: '主仓库',
    totalLocations: 1200,
    occupiedLocations: 980,
    usage: 82
  },
  {
    id: '2',
    name: '原料仓',
    totalLocations: 800,
    occupiedLocations: 520,
    usage: 65
  },
  {
    id: '3',
    name: '成品仓',
    totalLocations: 600,
    occupiedLocations: 456,
    usage: 76
  },
  {
    id: '4',
    name: '备件仓',
    totalLocations: 200,
    occupiedLocations: 85,
    usage: 43
  }
])

// 库位数据
const locationsData = ref([
  {
    id: '1',
    locationCode: 'A01-01-01',
    warehouseName: '主仓库',
    areaCode: 'A',
    type: 'shelf',
    length: 120,
    width: 100,
    height: 200,
    maxWeight: 1000,
    currentMaterial: {
      code: 'MAT001',
      name: '高强度钢板',
      quantity: 85,
      batchNo: 'BATCH001',
      inboundTime: '2024-01-15 09:30:00'
    },
    status: 'occupied',
    utilizationRate: 85,
    lastUpdateTime: '2024-01-18 14:30:00'
  },
  {
    id: '2',
    locationCode: 'A01-01-02',
    warehouseName: '主仓库',
    areaCode: 'A',
    type: 'shelf',
    length: 120,
    width: 100,
    height: 200,
    maxWeight: 1000,
    currentMaterial: null,
    status: 'normal',
    utilizationRate: 0,
    lastUpdateTime: '2024-01-17 16:20:00'
  },
  {
    id: '3',
    locationCode: 'B02-03-01',
    warehouseName: '主仓库',
    areaCode: 'B',
    type: 'pallet',
    length: 100,
    width: 80,
    height: 150,
    maxWeight: 800,
    currentMaterial: {
      code: 'MAT002',
      name: '电子元件IC-001',
      quantity: 1200,
      batchNo: 'BATCH002',
      inboundTime: '2024-01-16 11:15:00'
    },
    status: 'occupied',
    utilizationRate: 90,
    lastUpdateTime: '2024-01-18 10:45:00'
  },
  {
    id: '4',
    locationCode: 'C01-05-08',
    warehouseName: '成品仓',
    areaCode: 'C',
    type: 'normal',
    length: 80,
    width: 60,
    height: 180,
    maxWeight: 500,
    currentMaterial: null,
    status: 'reserved',
    utilizationRate: 0,
    lastUpdateTime: '2024-01-18 08:20:00'
  },
  {
    id: '5',
    locationCode: 'D01-02-03',
    warehouseName: '备件仓',
    areaCode: 'D',
    type: 'special',
    length: 150,
    width: 120,
    height: 220,
    maxWeight: 1500,
    currentMaterial: null,
    status: 'maintenance',
    utilizationRate: 0,
    lastUpdateTime: '2024-01-17 15:30:00'
  }
])

// 操作历史
const locationHistory = ref([
  {
    time: '2024-01-18 14:30:00',
    operation: '物料入库',
    description: '物料MAT001入库，数量85件',
    operator: '张三'
  },
  {
    time: '2024-01-15 09:30:00',
    operation: '库位创建',
    description: '创建库位A01-01-01',
    operator: '管理员'
  }
])

// 计算属性
const availableAreas = computed(() => {
  if (!filterForm.warehouseId) return ['A', 'B', 'C', 'D', 'E']
  // 根据选择的仓库返回对应的库区
  const areaMap: Record<string, string[]> = {
    '1': ['A', 'B', 'C'],
    '2': ['A', 'B'],
    '3': ['C', 'D'],
    '4': ['D', 'E']
  }
  return areaMap[filterForm.warehouseId] || []
})

const filteredLocations = computed(() => {
  let filtered = locationsData.value
  
  if (filterForm.warehouseId) {
    filtered = filtered.filter(loc => loc.warehouseName === getWarehouseName(filterForm.warehouseId))
  }
  
  if (filterForm.areaCode) {
    filtered = filtered.filter(loc => loc.areaCode === filterForm.areaCode)
  }
  
  if (filterForm.status) {
    filtered = filtered.filter(loc => loc.status === filterForm.status)
  }
  
  if (filterForm.locationCode) {
    filtered = filtered.filter(loc => loc.locationCode.includes(filterForm.locationCode))
  }
  
  return filtered
})

const currentWarehouseAreas = computed(() => {
  // 模拟库区数据
  return [
    { code: 'A', type: '高货架区', totalCount: 300, occupiedCount: 250, usage: 83 },
    { code: 'B', type: '托盘区', totalCount: 200, occupiedCount: 150, usage: 75 },
    { code: 'C', type: '普通货架区', totalCount: 400, occupiedCount: 320, usage: 80 },
    { code: 'D', type: '特殊存储区', totalCount: 100, occupiedCount: 45, usage: 45 }
  ]
})

const currentAreaLocations = computed(() => {
  // 根据选择的库区返回库位数据
  return filteredLocations.value
})

// 方法
const handleWarehouseChange = () => {
  filterForm.areaCode = ''
  handleSearch()
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    total.value = filteredLocations.value.length
    ElMessage.success('查询完成')
  }, 800)
}

const handleReset = () => {
  Object.keys(filterForm).forEach(key => {
    filterForm[key] = ''
  })
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('库位数据导出成功')
}

const handleOptimize = () => {
  ElMessage.info('正在分析库位使用情况，生成优化建议...')
}

const handleSelectionChange = (selection: any[]) => {
  selectedLocations.value = selection
}

const handleBatchOperation = () => {
  if (selectedLocations.value.length === 0) {
    ElMessage.warning('请先选择要操作的库位')
    return
  }
  ElMessage.success(`已选择${selectedLocations.value.length}个库位进行批量操作`)
}

const handleEditLocation = (location: any) => {
  isEditMode.value = true
  currentLocation.value = location
  Object.assign(locationForm, {
    warehouseId: getWarehouseId(location.warehouseName),
    areaCode: location.areaCode,
    locationCode: location.locationCode,
    type: location.type,
    length: location.length,
    width: location.width,
    height: location.height,
    maxWeight: location.maxWeight,
    remark: location.remark || ''
  })
  locationDialogVisible.value = true
}

const handleViewHistory = (location: any) => {
  currentLocation.value = location
  detailDialogVisible.value = true
}

const handleAdjustLocation = (location: any) => {
  ElMessage.info(`调整库位：${location.locationCode}`)
}

const handleLockLocation = (location: any) => {
  ElMessageBox.confirm(`确定要锁定库位 ${location.locationCode} 吗？`, '锁定确认').then(() => {
    location.status = 'locked'
    ElMessage.success('库位已锁定')
  })
}

const handleReserveLocation = (location: any) => {
  ElMessageBox.confirm(`确定要预留库位 ${location.locationCode} 吗？`, '预留确认').then(() => {
    location.status = 'reserved'
    ElMessage.success('库位已预留')
  })
}

const handleMaintenance = (location: any) => {
  ElMessageBox.confirm(`确定要将库位 ${location.locationCode} 设为维护状态吗？`, '维护确认').then(() => {
    location.status = 'maintenance'
    ElMessage.success('库位已设为维护状态')
  })
}

const handleSaveLocation = () => {
  locationFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      saveLoading.value = true
      
      setTimeout(() => {
        saveLoading.value = false
        locationDialogVisible.value = false
        
        if (isEditMode.value) {
          ElMessage.success('库位信息更新成功')
        } else {
          locationsData.value.push({
            id: Date.now().toString(),
            ...locationForm,
            warehouseName: getWarehouseName(locationForm.warehouseId),
            currentMaterial: null,
            status: 'normal',
            utilizationRate: 0,
            lastUpdateTime: new Date().toLocaleString()
          })
          ElMessage.success('库位创建成功')
        }
        
        // 重置表单
        Object.assign(locationForm, {
          warehouseId: '',
          areaCode: '',
          locationCode: '',
          type: '',
          length: 100,
          width: 80,
          height: 200,
          maxWeight: 1000,
          remark: ''
        })
      }, 1000)
    }
  })
}

const handleLocationClick = (location: any) => {
  currentLocation.value = location
  detailDialogVisible.value = true
}

const handleLevelChange = () => {
  // 切换可视化级别
}

const selectWarehouse = (warehouse: any) => {
  visualLevel.value = 'area'
}

const selectArea = (area: any) => {
  visualLevel.value = 'location'
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  handleSearch()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  handleSearch()
}

// 辅助方法
const getWarehouseName = (id: string) => {
  const nameMap: Record<string, string> = {
    '1': '主仓库',
    '2': '原料仓',
    '3': '成品仓',
    '4': '备件仓'
  }
  return nameMap[id] || ''
}

const getWarehouseId = (name: string) => {
  const idMap: Record<string, string> = {
    '主仓库': '1',
    '原料仓': '2',
    '成品仓': '3',
    '备件仓': '4'
  }
  return idMap[name] || ''
}

const getTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    normal: '',
    pallet: 'success',
    shelf: 'warning',
    floor: 'info',
    special: 'danger'
  }
  return typeMap[type] || ''
}

const getTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    normal: '普通库位',
    pallet: '托盘库位',
    shelf: '货架库位',
    floor: '地堆库位',
    special: '特殊库位'
  }
  return nameMap[type] || type
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    normal: 'success',
    occupied: 'warning',
    reserved: 'info',
    locked: 'danger',
    maintenance: 'info'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    normal: '正常',
    occupied: '占用',
    reserved: '预留',
    locked: '锁定',
    maintenance: '维护'
  }
  return nameMap[status] || status
}

const getUsageStatus = (usage: number) => {
  if (usage >= 90) return 'exception'
  if (usage >= 75) return 'warning'
  return 'success'
}

const getRowClassName = ({ row }: any) => {
  return `location-row-${row.status}`
}

const getAreaClass = (area: any) => {
  return `area-${area.usage >= 80 ? 'high' : area.usage >= 60 ? 'medium' : 'low'}-usage`
}

const getLocationClass = (location: any) => {
  return `location-${location.status}`
}

// 生命周期
onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.location-management-container {
  padding: $spacing-lg;
  
  .overview-card {
    margin-bottom: $spacing-lg;
    
    .overview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-lg;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .header-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    .location-statistics {
      .stat-item {
        display: flex;
        align-items: center;
        padding: $spacing-lg;
        border-radius: $border-radius-base;
        color: white;
        
        &.stat-total {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        &.stat-occupied {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }
        
        &.stat-reserved {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }
        
        &.stat-maintenance {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }
        
        .stat-icon {
          margin-right: $spacing-md;
          opacity: 0.8;
        }
        
        .stat-content {
          flex: 1;
          
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: $spacing-xs;
          }
          
          .stat-label {
            font-size: $font-size-base;
            margin-bottom: $spacing-sm;
            opacity: 0.9;
          }
          
          .stat-usage {
            :deep(.el-progress-bar__outer) {
              background-color: rgba(255, 255, 255, 0.3);
            }
            
            :deep(.el-progress-bar__inner) {
              background-color: rgba(255, 255, 255, 0.8);
            }
          }
        }
      }
    }
  }
  
  .filter-card,
  .table-card,
  .visual-card {
    margin-bottom: $spacing-lg;
    
    .table-header,
    .visual-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .table-actions,
      .visual-controls {
        display: flex;
        gap: $spacing-sm;
        align-items: center;
      }
    }
  }
  
  .material-info {
    display: flex;
    gap: $spacing-sm;
    
    .material-code {
      font-weight: 500;
      color: $primary-color;
    }
    
    .material-name {
      color: $text-secondary;
    }
  }
  
  .quantity-info {
    font-size: $font-size-sm;
    color: $text-secondary;
    margin-top: $spacing-xs;
  }
  
  .empty-location {
    color: $text-disabled;
    font-style: italic;
  }
  
  // 可视化布局样式
  .warehouse-layout {
    min-height: 400px;
    
    .warehouse-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: $spacing-md;
      
      .warehouse-item {
        border: 1px solid $border-color;
        border-radius: $border-radius-base;
        padding: $spacing-md;
        cursor: pointer;
        transition: all $transition-duration;
        
        &:hover {
          border-color: $primary-color;
          box-shadow: $box-shadow-light;
        }
        
        .warehouse-header {
          h5 {
            margin: 0 0 $spacing-sm 0;
            color: $text-primary;
          }
        }
        
        .warehouse-stats {
          margin-top: $spacing-sm;
          
          .stat {
            font-size: $font-size-sm;
            color: $text-secondary;
            margin-bottom: $spacing-xs;
          }
        }
      }
    }
    
    .area-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: $spacing-md;
      
      .area-item {
        border: 2px solid $border-color;
        border-radius: $border-radius-base;
        padding: $spacing-md;
        cursor: pointer;
        text-align: center;
        transition: all $transition-duration;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: $box-shadow-light;
        }
        
        &.area-high-usage {
          border-color: $error-color;
          background-color: rgba(245, 34, 45, 0.05);
        }
        
        &.area-medium-usage {
          border-color: $warning-color;
          background-color: rgba(250, 173, 20, 0.05);
        }
        
        &.area-low-usage {
          border-color: $success-color;
          background-color: rgba(82, 196, 26, 0.05);
        }
        
        .area-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: $spacing-sm;
          
          h6 {
            margin: 0;
            color: $text-primary;
          }
          
          .area-type {
            font-size: $font-size-xs;
            color: $text-secondary;
          }
        }
        
        .area-stats {
          margin-top: $spacing-sm;
          font-size: $font-size-sm;
          color: $text-secondary;
        }
      }
    }
    
    .location-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: $spacing-xs;
      
      .location-item {
        border: 1px solid $border-color;
        border-radius: $border-radius-sm;
        padding: $spacing-xs;
        cursor: pointer;
        text-align: center;
        font-size: $font-size-xs;
        min-height: 80px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        
        &.location-normal {
          background-color: #f6ffed;
          border-color: $success-color;
        }
        
        &.location-occupied {
          background-color: #fff7e6;
          border-color: $warning-color;
        }
        
        &.location-reserved {
          background-color: #f0f9ff;
          border-color: $info-color;
        }
        
        &.location-locked {
          background-color: #fff2f0;
          border-color: $error-color;
        }
        
        &.location-maintenance {
          background-color: #f9f9f9;
          border-color: $text-disabled;
        }
        
        .location-code {
          font-weight: 500;
          font-size: $font-size-xs;
        }
        
        .location-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          
          .material-short {
            color: $primary-color;
            font-weight: 500;
          }
          
          .empty-slot {
            color: $text-disabled;
          }
        }
        
        .location-status {
          font-size: 10px;
          color: $text-secondary;
        }
      }
    }
  }
  
  .legend {
    margin-top: $spacing-lg;
    display: flex;
    gap: $spacing-lg;
    justify-content: center;
    
    .legend-item {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      
      .legend-color {
        width: 16px;
        height: 16px;
        border-radius: $border-radius-sm;
        
        &.normal {
          background-color: $success-color;
        }
        
        &.occupied {
          background-color: $warning-color;
        }
        
        &.reserved {
          background-color: $info-color;
        }
        
        &.locked {
          background-color: $error-color;
        }
        
        &.maintenance {
          background-color: $text-disabled;
        }
      }
    }
  }
  
  .material-detail,
  .location-history {
    margin-top: $spacing-lg;
    
    h5 {
      margin-bottom: $spacing-md;
      color: $text-primary;
    }
  }
  
  :deep(.location-row-normal) {
    background-color: #f6ffed;
  }
  
  :deep(.location-row-occupied) {
    background-color: #fff7e6;
  }
  
  :deep(.location-row-reserved) {
    background-color: #f0f9ff;
  }
  
  :deep(.location-row-locked) {
    background-color: #fff2f0;
  }
  
  :deep(.location-row-maintenance) {
    background-color: #f9f9f9;
  }
  
  .pagination {
    margin-top: $spacing-lg;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .location-management-container {
    padding: $spacing-md;
    
    .overview-header,
    .table-header,
    .visual-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .location-statistics {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .warehouse-grid,
    .area-grid {
      grid-template-columns: 1fr;
    }
    
    .location-grid {
      grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    }
  }
}
</style>