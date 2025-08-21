<template>
  <div class="inventory-query-container">
    <!-- 查询条件卡片 -->
    <el-card class="search-card">
      <div class="search-header">
        <h4>库存查询</h4>
        <el-button type="primary" @click="toggleAdvanced" :icon="Operation">
          {{ showAdvanced ? '收起高级' : '高级查询' }}
        </el-button>
      </div>

      <el-form :model="searchForm" :inline="true" class="search-form">
        <!-- 基础查询 -->
        <el-form-item label="物料编码">
          <el-input
            v-model="searchForm.materialCode"
            placeholder="请输入物料编码"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="物料名称">
          <el-input
            v-model="searchForm.materialName"
            placeholder="请输入物料名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouseId" placeholder="全部仓库" clearable style="width: 150px">
            <el-option label="主仓库" value="1" />
            <el-option label="原料仓" value="2" />
            <el-option label="成品仓" value="3" />
            <el-option label="备件仓" value="4" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="库区">
          <el-select v-model="searchForm.areaId" placeholder="全部库区" clearable style="width: 120px">
            <el-option label="A区" value="A" />
            <el-option label="B区" value="B" />
            <el-option label="C区" value="C" />
            <el-option label="D区" value="D" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">查询</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
          <el-button type="success" @click="handleExport" :icon="Download">导出</el-button>
        </el-form-item>
      </el-form>

      <!-- 高级查询 -->
      <el-collapse-transition>
        <div v-show="showAdvanced" class="advanced-search">
          <el-form :model="searchForm" :inline="true">
            <el-form-item label="物料分类">
              <el-cascader
                v-model="searchForm.categoryPath"
                :options="categoryOptions"
                :props="{ value: 'id', label: 'name', children: 'children' }"
                placeholder="请选择物料分类"
                clearable
                style="width: 200px"
              />
            </el-form-item>
            
            <el-form-item label="库存状态">
              <el-select v-model="searchForm.stockStatus" placeholder="全部状态" clearable style="width: 120px">
                <el-option label="正常" value="normal" />
                <el-option label="冻结" value="frozen" />
                <el-option label="待检" value="pending" />
                <el-option label="不合格" value="rejected" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="库存数量">
              <el-input
                v-model="searchForm.minQty"
                placeholder="最小值"
                style="width: 80px"
                type="number"
              />
              <span style="margin: 0 8px;">-</span>
              <el-input
                v-model="searchForm.maxQty"
                placeholder="最大值"
                style="width: 80px"
                type="number"
              />
            </el-form-item>
            
            <el-form-item label="ABC分类">
              <el-select v-model="searchForm.abcCategory" placeholder="全部" clearable style="width: 100px">
                <el-option label="A类" value="A" />
                <el-option label="B类" value="B" />
                <el-option label="C类" value="C" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="库龄范围">
              <el-select v-model="searchForm.ageRange" placeholder="全部" clearable style="width: 120px">
                <el-option label="30天内" value="30" />
                <el-option label="30-90天" value="30-90" />
                <el-option label="90-180天" value="90-180" />
                <el-option label="180天以上" value="180+" />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
      </el-collapse-transition>
    </el-card>

    <!-- 统计概览 -->
    <el-card class="statistics-card">
      <div class="statistics-header">
        <h4>库存概览</h4>
        <el-radio-group v-model="statisticsType" @change="handleStatisticsChange">
          <el-radio-button label="quantity">数量统计</el-radio-button>
          <el-radio-button label="value">价值统计</el-radio-button>
          <el-radio-button label="turnover">周转统计</el-radio-button>
        </el-radio-group>
      </div>
      
      <el-row :gutter="20" class="statistics-row">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalSku }}</div>
            <div class="stat-label">总SKU数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalQuantity.toLocaleString() }}</div>
            <div class="stat-label">总库存数量</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">¥{{ statistics.totalValue.toLocaleString() }}</div>
            <div class="stat-label">总库存价值</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.avgTurnover }}</div>
            <div class="stat-label">平均周转率</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 库存分布图表 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h4>仓库库存分布</h4>
          </div>
          <div ref="warehouseChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h4>ABC分析</h4>
          </div>
          <div ref="abcChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存明细表格 -->
    <el-card class="table-card">
      <div class="table-header">
        <h4>库存明细</h4>
        <div class="table-actions">
          <el-button-group>
            <el-button :type="viewMode === 'summary' ? 'primary' : 'default'" @click="viewMode = 'summary'">
              汇总视图
            </el-button>
            <el-button :type="viewMode === 'detail' ? 'primary' : 'default'" @click="viewMode = 'detail'">
              明细视图
            </el-button>
          </el-button-group>
          <el-button type="warning" @click="handleLowStockAlert" :icon="Warning">
            库存预警
          </el-button>
        </div>
      </div>

      <!-- 汇总视图 -->
      <el-table
        v-if="viewMode === 'summary'"
        :data="summaryData"
        v-loading="loading"
        border
        stripe
        @sort-change="handleSortChange"
        :default-sort="{ prop: 'totalValue', order: 'descending' }"
      >
        <el-table-column prop="materialCode" label="物料编码" width="120" fixed="left" sortable />
        <el-table-column prop="materialName" label="物料名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        
        <el-table-column prop="totalQuantity" label="总库存" width="120" align="right" sortable>
          <template #default="{ row }">
            <span :class="getQuantityClass(row.totalQuantity, row.safetyStock)">
              {{ row.totalQuantity.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="availableQuantity" label="可用库存" width="120" align="right" sortable />
        <el-table-column prop="frozenQuantity" label="冻结库存" width="120" align="right" />
        
        <el-table-column prop="unitPrice" label="单价" width="100" align="right" sortable>
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="totalValue" label="库存价值" width="120" align="right" sortable>
          <template #default="{ row }">
            ¥{{ (row.totalQuantity * row.unitPrice).toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column prop="safetyStock" label="安全库存" width="120" align="right" />
        <el-table-column prop="abcCategory" label="ABC分类" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getAbcTagType(row.abcCategory)" size="small">
              {{ row.abcCategory }}类
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="turnoverRate" label="周转率" width="100" align="right" sortable>
          <template #default="{ row }">
            {{ row.turnoverRate.toFixed(2) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">查看明细</el-button>
            <el-button type="info" link @click="handleViewMovement(row)">流水记录</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 明细视图 -->
      <el-table
        v-else
        :data="detailData"
        v-loading="loading"
        border
        stripe
        @sort-change="handleSortChange"
      >
        <el-table-column prop="materialCode" label="物料编码" width="120" fixed="left" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        <el-table-column prop="areaCode" label="库区" width="80" align="center" />
        <el-table-column prop="locationCode" label="库位" width="120" />
        <el-table-column prop="batchNo" label="批次号" width="120" />
        
        <el-table-column prop="quantity" label="库存数量" width="120" align="right" sortable>
          <template #default="{ row }">
            <span :class="getQuantityClass(row.quantity, row.safetyStock)">
              {{ row.quantity.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="expiryDate" label="到期日期" width="120">
          <template #default="{ row }">
            <span :class="getExpiryClass(row.expiryDate)">
              {{ row.expiryDate }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="stockAge" label="库龄(天)" width="100" align="right" sortable>
          <template #default="{ row }">
            <span :class="getAgeClass(row.stockAge)">
              {{ row.stockAge }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="lastUpdateTime" label="最后更新" width="160" />
        
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="info" link @click="handleViewBatch(row)">批次详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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

    <!-- 库存明细对话框 -->
    <el-dialog v-model="detailDialogVisible" title="库存明细" width="1000px">
      <div v-if="currentMaterial">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="物料编码">{{ currentMaterial.materialCode }}</el-descriptions-item>
          <el-descriptions-item label="物料名称">{{ currentMaterial.materialName }}</el-descriptions-item>
          <el-descriptions-item label="规格型号">{{ currentMaterial.specification }}</el-descriptions-item>
          <el-descriptions-item label="物料分类">{{ currentMaterial.category }}</el-descriptions-item>
          <el-descriptions-item label="计量单位">{{ currentMaterial.unit }}</el-descriptions-item>
          <el-descriptions-item label="ABC分类">
            <el-tag :type="getAbcTagType(currentMaterial.abcCategory)">
              {{ currentMaterial.abcCategory }}类
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-top: 20px;">各库位库存分布</h4>
        <el-table :data="currentMaterial.locations" border size="small">
          <el-table-column prop="warehouseName" label="仓库" />
          <el-table-column prop="areaCode" label="库区" />
          <el-table-column prop="locationCode" label="库位" />
          <el-table-column prop="batchNo" label="批次号" />
          <el-table-column prop="quantity" label="数量" align="right" />
          <el-table-column prop="status" label="状态">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusName(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  Search,
  Refresh,
  Download,
  Operation,
  Warning
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showAdvanced = ref(false)
const statisticsType = ref('quantity')
const viewMode = ref<'summary' | 'detail'>('summary')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const detailDialogVisible = ref(false)

const warehouseChartRef = ref()
const abcChartRef = ref()
const currentMaterial = ref<any>(null)

// 搜索表单
const searchForm = reactive({
  materialCode: '',
  materialName: '',
  warehouseId: '',
  areaId: '',
  categoryPath: [],
  stockStatus: '',
  minQty: '',
  maxQty: '',
  abcCategory: '',
  ageRange: ''
})

// 物料分类选项
const categoryOptions = ref([
  {
    id: '1',
    name: '原材料',
    children: [
      { id: '1-1', name: '金属材料' },
      { id: '1-2', name: '化工原料' },
      { id: '1-3', name: '包装材料' }
    ]
  },
  {
    id: '2',
    name: '半成品',
    children: [
      { id: '2-1', name: '加工件' },
      { id: '2-2', name: '组装件' }
    ]
  },
  {
    id: '3',
    name: '成品',
    children: [
      { id: '3-1', name: '电子产品' },
      { id: '3-2', name: '机械产品' }
    ]
  }
])

// 统计数据
const statistics = reactive({
  totalSku: 1256,
  totalQuantity: 58924,
  totalValue: 2845600,
  avgTurnover: 3.2
})

// 汇总数据
const summaryData = ref([
  {
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    category: '金属材料',
    unit: '张',
    totalQuantity: 850,
    availableQuantity: 750,
    frozenQuantity: 100,
    unitPrice: 2800,
    safetyStock: 200,
    abcCategory: 'A',
    turnoverRate: 4.2,
    specification: '3mm*1200*2400'
  },
  {
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    category: '电子器件',
    unit: '个',
    totalQuantity: 15600,
    availableQuantity: 15200,
    frozenQuantity: 400,
    unitPrice: 12.5,
    safetyStock: 5000,
    abcCategory: 'B',
    turnoverRate: 6.8,
    specification: 'DIP-8封装'
  },
  {
    materialCode: 'MAT003',
    materialName: '包装纸箱',
    category: '包装材料',
    unit: '个',
    totalQuantity: 2800,
    availableQuantity: 2800,
    frozenQuantity: 0,
    unitPrice: 3.2,
    safetyStock: 1000,
    abcCategory: 'C',
    turnoverRate: 12.5,
    specification: '350*250*150mm'
  },
  {
    materialCode: 'MAT004',
    materialName: '精密轴承',
    category: '机械零件',
    unit: '套',
    totalQuantity: 320,
    availableQuantity: 280,
    frozenQuantity: 40,
    unitPrice: 580,
    safetyStock: 50,
    abcCategory: 'A',
    turnoverRate: 2.1,
    specification: '6205-2RS'
  },
  {
    materialCode: 'MAT005',
    materialName: '塑料颗粒',
    category: '化工原料',
    unit: 'kg',
    totalQuantity: 25600,
    availableQuantity: 24800,
    frozenQuantity: 800,
    unitPrice: 8.5,
    safetyStock: 5000,
    abcCategory: 'B',
    turnoverRate: 8.9,
    specification: 'ABS颗粒'
  }
])

// 明细数据
const detailData = ref([
  {
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    warehouseName: '主仓库',
    areaCode: 'A',
    locationCode: 'A01-01-01',
    batchNo: 'BATCH001',
    quantity: 280,
    status: 'normal',
    productionDate: '2024-01-10',
    expiryDate: '2026-01-10',
    stockAge: 8,
    lastUpdateTime: '2024-01-18 14:30:00'
  },
  {
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    warehouseName: '主仓库',
    areaCode: 'A',
    locationCode: 'A01-01-02',
    batchNo: 'BATCH002',
    quantity: 320,
    status: 'normal',
    productionDate: '2024-01-05',
    expiryDate: '2026-01-05',
    stockAge: 13,
    lastUpdateTime: '2024-01-18 15:20:00'
  },
  {
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    warehouseName: '主仓库',
    areaCode: 'B',
    locationCode: 'B02-03-01',
    batchNo: 'BATCH003',
    quantity: 250,
    status: 'frozen',
    productionDate: '2023-12-28',
    expiryDate: '2025-12-28',
    stockAge: 21,
    lastUpdateTime: '2024-01-17 10:15:00'
  },
  {
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    warehouseName: '成品仓',
    areaCode: 'C',
    locationCode: 'C01-05-08',
    batchNo: 'BATCH004',
    quantity: 8500,
    status: 'normal',
    productionDate: '2024-01-15',
    expiryDate: '2027-01-15',
    stockAge: 3,
    lastUpdateTime: '2024-01-18 16:45:00'
  },
  {
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    warehouseName: '成品仓',
    areaCode: 'C',
    locationCode: 'C02-02-05',
    batchNo: 'BATCH005',
    quantity: 7100,
    status: 'normal',
    productionDate: '2024-01-12',
    expiryDate: '2027-01-12',
    stockAge: 6,
    lastUpdateTime: '2024-01-18 11:30:00'
  }
])

// 方法
const toggleAdvanced = () => {
  showAdvanced.value = !showAdvanced.value
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    total.value = viewMode.value === 'summary' ? summaryData.value.length : detailData.value.length
    ElMessage.success('查询完成')
  }, 800)
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'categoryPath') {
      searchForm[key] = []
    } else {
      searchForm[key] = ''
    }
  })
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('库存数据导出成功')
}

const handleStatisticsChange = (value: string) => {
  // 根据不同类型更新统计数据
  ElMessage.info(`切换到${value === 'quantity' ? '数量' : value === 'value' ? '价值' : '周转'}统计视图`)
}

const handleSortChange = ({ prop, order }: any) => {
  ElMessage.info(`按${prop}${order === 'ascending' ? '升序' : '降序'}排序`)
}

const handleViewDetail = (row: any) => {
  currentMaterial.value = {
    ...row,
    locations: [
      {
        warehouseName: '主仓库',
        areaCode: 'A',
        locationCode: 'A01-01-01',
        batchNo: 'BATCH001',
        quantity: 280,
        status: 'normal'
      },
      {
        warehouseName: '主仓库',
        areaCode: 'A',
        locationCode: 'A01-01-02',
        batchNo: 'BATCH002',
        quantity: 320,
        status: 'normal'
      },
      {
        warehouseName: '主仓库',
        areaCode: 'B',
        locationCode: 'B02-03-01',
        batchNo: 'BATCH003',
        quantity: 250,
        status: 'frozen'
      }
    ]
  }
  detailDialogVisible.value = true
}

const handleViewMovement = (row: any) => {
  router.push(`/inventory/movement/${row.materialCode}`)
}

const handleViewBatch = (row: any) => {
  ElMessage.info(`查看批次详情：${row.batchNo}`)
}

const handleLowStockAlert = () => {
  const lowStockItems = summaryData.value.filter(item => item.totalQuantity < item.safetyStock)
  if (lowStockItems.length > 0) {
    ElMessage.warning(`发现${lowStockItems.length}个SKU库存低于安全库存`)
  } else {
    ElMessage.success('当前无库存预警')
  }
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
const getQuantityClass = (quantity: number, safetyStock: number) => {
  if (quantity < safetyStock) return 'low-stock'
  if (quantity < safetyStock * 1.5) return 'warning-stock'
  return ''
}

const getAbcTagType = (category: string) => {
  const typeMap: Record<string, string> = {
    A: 'danger',
    B: 'warning', 
    C: 'success'
  }
  return typeMap[category] || ''
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    normal: 'success',
    frozen: 'info',
    pending: 'warning',
    rejected: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    normal: '正常',
    frozen: '冻结',
    pending: '待检',
    rejected: '不合格'
  }
  return nameMap[status] || status
}

const getExpiryClass = (expiryDate: string) => {
  const expiry = new Date(expiryDate)
  const now = new Date()
  const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  
  if (diffDays < 30) return 'expired-soon'
  if (diffDays < 90) return 'expiry-warning'
  return ''
}

const getAgeClass = (age: number) => {
  if (age > 180) return 'old-stock'
  if (age > 90) return 'aging-stock'
  return ''
}

// 初始化图表
const initWarehouseChart = () => {
  const chart = echarts.init(warehouseChartRef.value)
  const option = {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        name: '仓库分布',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        data: [
          { value: 35, name: '主仓库' },
          { value: 25, name: '原料仓' },
          { value: 25, name: '成品仓' },
          { value: 15, name: '备件仓' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  chart.setOption(option)
}

const initAbcChart = () => {
  const chart = echarts.init(abcChartRef.value)
  const option = {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['A类', 'B类', 'C类']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: 'SKU数量',
        type: 'bar',
        data: [180, 450, 626],
        itemStyle: {
          color: function(params: any) {
            const colors = ['#ff4d4f', '#faad14', '#52c41a']
            return colors[params.dataIndex]
          }
        }
      }
    ]
  }
  chart.setOption(option)
}

// 生命周期
onMounted(() => {
  handleSearch()
  
  nextTick(() => {
    initWarehouseChart()
    initAbcChart()
  })
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.inventory-query-container {
  padding: $spacing-lg;
  
  .search-card {
    margin-bottom: $spacing-lg;
    
    .search-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .advanced-search {
      padding-top: $spacing-md;
      border-top: 1px solid $border-color;
    }
  }
  
  .statistics-card {
    margin-bottom: $spacing-lg;
    
    .statistics-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .statistics-row {
      .stat-item {
        text-align: center;
        padding: $spacing-md;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: $border-radius-base;
        color: white;
        
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          margin-bottom: $spacing-xs;
        }
        
        .stat-label {
          font-size: $font-size-sm;
          opacity: 0.9;
        }
      }
    }
  }
  
  .chart-card {
    margin-bottom: $spacing-lg;
    
    .chart-header {
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
    }
    
    .chart-container {
      height: 300px;
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .table-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
    
    // 库存状态样式
    .low-stock {
      color: $danger-color;
      font-weight: bold;
    }
    
    .warning-stock {
      color: $warning-color;
      font-weight: 500;
    }
    
    .expired-soon {
      color: $danger-color;
      font-weight: bold;
    }
    
    .expiry-warning {
      color: $warning-color;
    }
    
    .old-stock {
      color: $danger-color;
      font-weight: bold;
    }
    
    .aging-stock {
      color: $warning-color;
    }
    
    .pagination {
      margin-top: $spacing-lg;
      display: flex;
      justify-content: flex-end;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .inventory-query-container {
    padding: $spacing-md;
    
    .search-header,
    .statistics-header,
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .statistics-row {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .chart-container {
      height: 250px;
    }
  }
}
</style>