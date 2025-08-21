<template>
  <div class="material-detail">
    <div class="page-header">
      <div class="header-left">
        <el-button type="text" @click="goBack" :icon="ArrowLeft">
          返回列表
        </el-button>
      </div>
      <div class="header-center">
        <h1 class="page-title">物料详情</h1>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleEdit" :icon="Edit">
          编辑
        </el-button>
        <el-button type="success" @click="handlePrint" :icon="Printer">
          打印
        </el-button>
        <el-button type="warning" @click="handleExport" :icon="Download">
          导出
        </el-button>
        <el-dropdown>
          <el-button type="info">
            更多操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleCopy">复制物料</el-dropdown-item>
              <el-dropdown-item @click="handleHistory">变更历史</el-dropdown-item>
              <el-dropdown-item @click="handleToggleStatus">
                {{ materialData.status === 'active' ? '停用' : '启用' }}
              </el-dropdown-item>
              <el-dropdown-item @click="handleDelete" divided>删除物料</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 基本信息卡片 -->
    <el-card class="info-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="header-title">基本信息</span>
          <el-tag :type="getStatusTagType(materialData.status)" size="large">
            {{ getStatusText(materialData.status) }}
          </el-tag>
        </div>
      </template>
      <el-row :gutter="20" class="info-row">
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">物料编码</span>
            <span class="info-value">{{ materialData.materialCode }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">物料名称</span>
            <span class="info-value">{{ materialData.materialName }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">物料分类</span>
            <span class="info-value">{{ materialData.categoryName }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="info-row">
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">规格型号</span>
            <span class="info-value">{{ materialData.specification }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">基本单位</span>
            <span class="info-value">{{ materialData.unit }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="info-item">
            <span class="info-label">品牌</span>
            <span class="info-value">{{ materialData.brand || '-' }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="info-row">
        <el-col :span="24">
          <div class="info-item">
            <span class="info-label">物料描述</span>
            <span class="info-value">{{ materialData.description || '暂无描述' }}</span>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 标签页 -->
    <el-card class="detail-card" shadow="never">
      <el-tabs v-model="activeTab" type="card">
        <!-- 库存信息 -->
        <el-tab-pane label="库存信息" name="stock">
          <div class="tab-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-card class="stat-card" shadow="hover">
                  <el-statistic title="当前库存" :value="materialData.stockQty">
                    <template #suffix>{{ materialData.unit }}</template>
                  </el-statistic>
                  <div class="stat-footer">
                    <el-progress
                      :percentage="getStockPercentage()"
                      :color="getStockColor"
                      :stroke-width="10"
                    />
                    <span class="stat-desc">库存水平</span>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card class="stat-card" shadow="hover">
                  <el-statistic title="可用库存" :value="materialData.availableQty">
                    <template #suffix>{{ materialData.unit }}</template>
                  </el-statistic>
                  <div class="stat-footer">
                    <span class="stat-desc">未分配库存: {{ materialData.stockQty - materialData.availableQty }} {{ materialData.unit }}</span>
                  </div>
                </el-card>
              </el-col>
            </el-row>
            
            <el-descriptions :column="3" border style="margin-top: 20px">
              <el-descriptions-item label="安全库存">
                {{ materialData.safetyStock }} {{ materialData.unit }}
              </el-descriptions-item>
              <el-descriptions-item label="最小库存">
                {{ materialData.minStock }} {{ materialData.unit }}
              </el-descriptions-item>
              <el-descriptions-item label="最大库存">
                {{ materialData.maxStock }} {{ materialData.unit }}
              </el-descriptions-item>
              <el-descriptions-item label="补货点">
                {{ materialData.reorderPoint }} {{ materialData.unit }}
              </el-descriptions-item>
              <el-descriptions-item label="补货批量">
                {{ materialData.reorderQty }} {{ materialData.unit }}
              </el-descriptions-item>
              <el-descriptions-item label="ABC分类">
                <el-tag>{{ materialData.abcClass }}类</el-tag>
              </el-descriptions-item>
            </el-descriptions>

            <!-- 库存分布 -->
            <div class="stock-distribution">
              <h4>库存分布</h4>
              <el-table :data="stockDistribution" style="width: 100%">
                <el-table-column prop="warehouseName" label="仓库" width="150" />
                <el-table-column prop="areaName" label="库区" width="150" />
                <el-table-column prop="locationCode" label="库位" width="150" />
                <el-table-column prop="batchNo" label="批次号" width="150" />
                <el-table-column prop="quantity" label="数量" width="120">
                  <template #default="{ row }">
                    {{ row.quantity }} {{ materialData.unit }}
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.status === 'normal' ? 'success' : 'warning'" size="small">
                      {{ row.status === 'normal' ? '正常' : '锁定' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="expiryDate" label="有效期至" width="120" />
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <!-- 价格信息 -->
        <el-tab-pane label="价格信息" name="price">
          <div class="tab-content">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-card class="price-card" shadow="hover">
                  <div class="price-item">
                    <span class="price-label">标准单价</span>
                    <span class="price-value">¥{{ materialData.unitPrice }}</span>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card class="price-card" shadow="hover">
                  <div class="price-item">
                    <span class="price-label">最新采购价</span>
                    <span class="price-value">¥{{ materialData.lastPurchasePrice }}</span>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card class="price-card" shadow="hover">
                  <div class="price-item">
                    <span class="price-label">平均成本</span>
                    <span class="price-value">¥{{ materialData.averageCost }}</span>
                  </div>
                </el-card>
              </el-col>
            </el-row>

            <!-- 价格历史 -->
            <div class="price-history" style="margin-top: 20px">
              <h4>价格变动历史</h4>
              <div ref="priceChartRef" style="height: 300px"></div>
            </div>

            <!-- 价格明细 -->
            <el-table :data="priceHistory" style="width: 100%; margin-top: 20px">
              <el-table-column prop="date" label="日期" width="150" />
              <el-table-column prop="type" label="类型" width="120">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'purchase' ? 'primary' : 'warning'" size="small">
                    {{ row.type === 'purchase' ? '采购' : '调整' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="oldPrice" label="原价格" width="120">
                <template #default="{ row }">¥{{ row.oldPrice }}</template>
              </el-table-column>
              <el-table-column prop="newPrice" label="新价格" width="120">
                <template #default="{ row }">¥{{ row.newPrice }}</template>
              </el-table-column>
              <el-table-column prop="changeRate" label="变动率" width="120">
                <template #default="{ row }">
                  <span :class="row.changeRate > 0 ? 'text-danger' : 'text-success'">
                    {{ row.changeRate > 0 ? '+' : '' }}{{ row.changeRate }}%
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="操作人" width="120" />
              <el-table-column prop="remark" label="备注" min-width="150" />
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 供应商信息 -->
        <el-tab-pane label="供应商信息" name="supplier">
          <div class="tab-content">
            <div class="supplier-main">
              <el-card shadow="hover">
                <template #header>
                  <span>主供应商</span>
                </template>
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="供应商编码">
                    {{ materialData.mainSupplier?.code }}
                  </el-descriptions-item>
                  <el-descriptions-item label="供应商名称">
                    {{ materialData.mainSupplier?.name }}
                  </el-descriptions-item>
                  <el-descriptions-item label="联系人">
                    {{ materialData.mainSupplier?.contact }}
                  </el-descriptions-item>
                  <el-descriptions-item label="联系电话">
                    {{ materialData.mainSupplier?.phone }}
                  </el-descriptions-item>
                  <el-descriptions-item label="供货周期">
                    {{ materialData.mainSupplier?.leadTime }}天
                  </el-descriptions-item>
                  <el-descriptions-item label="最小订量">
                    {{ materialData.mainSupplier?.moq }} {{ materialData.unit }}
                  </el-descriptions-item>
                  <el-descriptions-item label="供应价格">
                    ¥{{ materialData.mainSupplier?.price }}
                  </el-descriptions-item>
                  <el-descriptions-item label="评级">
                    <el-rate v-model="materialData.mainSupplier.rating" disabled />
                  </el-descriptions-item>
                </el-descriptions>
              </el-card>
            </div>

            <div class="supplier-alternatives" style="margin-top: 20px">
              <h4>备选供应商</h4>
              <el-table :data="alternativeSuppliers" style="width: 100%">
                <el-table-column prop="code" label="供应商编码" width="120" />
                <el-table-column prop="name" label="供应商名称" min-width="180" />
                <el-table-column prop="price" label="供应价格" width="120">
                  <template #default="{ row }">¥{{ row.price }}</template>
                </el-table-column>
                <el-table-column prop="leadTime" label="供货周期" width="100">
                  <template #default="{ row }">{{ row.leadTime }}天</template>
                </el-table-column>
                <el-table-column prop="moq" label="最小订量" width="100">
                  <template #default="{ row }">{{ row.moq }}</template>
                </el-table-column>
                <el-table-column prop="rating" label="评级" width="150">
                  <template #default="{ row }">
                    <el-rate v-model="row.rating" disabled size="small" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" size="small" @click="setAsMainSupplier(row)">
                      设为主供
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <!-- 批次信息 -->
        <el-tab-pane label="批次信息" name="batch" v-if="materialData.isBatchManaged">
          <div class="tab-content">
            <el-table :data="batchList" style="width: 100%">
              <el-table-column prop="batchNo" label="批次号" width="150" />
              <el-table-column prop="productionDate" label="生产日期" width="120" />
              <el-table-column prop="expiryDate" label="有效期至" width="120" />
              <el-table-column prop="remainDays" label="剩余天数" width="100">
                <template #default="{ row }">
                  <el-tag
                    :type="row.remainDays > 90 ? 'success' : row.remainDays > 30 ? 'warning' : 'danger'"
                  >
                    {{ row.remainDays }}天
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="quantity" label="批次数量" width="120">
                <template #default="{ row }">
                  {{ row.quantity }} {{ materialData.unit }}
                </template>
              </el-table-column>
              <el-table-column prop="availableQty" label="可用数量" width="120">
                <template #default="{ row }">
                  {{ row.availableQty }} {{ materialData.unit }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getBatchStatusType(row.status)" size="small">
                    {{ getBatchStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="qualityStatus" label="质量状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.qualityStatus === 'qualified' ? 'success' : 'warning'" size="small">
                    {{ row.qualityStatus === 'qualified' ? '合格' : '待检' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <template #default="{ row }">
                  <el-button type="text" @click="viewBatchDetail(row)">详情</el-button>
                  <el-button type="text" @click="traceBatch(row)">追溯</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 质检信息 -->
        <el-tab-pane label="质检信息" name="quality">
          <div class="tab-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="是否需要质检">
                <el-tag :type="materialData.requiresQC ? 'warning' : 'success'">
                  {{ materialData.requiresQC ? '需要质检' : '免检' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="质检方案">
                {{ materialData.qcPlan || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="抽检比例">
                {{ materialData.samplingRate || 0 }}%
              </el-descriptions-item>
              <el-descriptions-item label="质检标准">
                {{ materialData.qcStandard || '-' }}
              </el-descriptions-item>
            </el-descriptions>

            <div class="quality-records" style="margin-top: 20px">
              <h4>质检记录</h4>
              <el-table :data="qualityRecords" style="width: 100%">
                <el-table-column prop="date" label="质检日期" width="150" />
                <el-table-column prop="batchNo" label="批次号" width="150" />
                <el-table-column prop="inspector" label="质检员" width="120" />
                <el-table-column prop="sampleQty" label="抽检数量" width="100" />
                <el-table-column prop="result" label="质检结果" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.result === 'qualified' ? 'success' : 'danger'" size="small">
                      {{ row.result === 'qualified' ? '合格' : '不合格' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="defectRate" label="不良率" width="100">
                  <template #default="{ row }">
                    <span :class="row.defectRate > 5 ? 'text-danger' : ''">
                      {{ row.defectRate }}%
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="remark" label="备注" min-width="200" />
                <el-table-column label="操作" width="100" fixed="right">
                  <template #default="{ row }">
                    <el-button type="text" @click="viewQCReport(row)">查看报告</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <!-- 交易记录 -->
        <el-tab-pane label="交易记录" name="transaction">
          <div class="tab-content">
            <div class="transaction-filter">
              <el-form inline>
                <el-form-item label="交易类型">
                  <el-select v-model="transFilter.type" placeholder="全部" clearable>
                    <el-option label="入库" value="inbound" />
                    <el-option label="出库" value="outbound" />
                    <el-option label="调拨" value="transfer" />
                    <el-option label="盘点" value="stocktaking" />
                  </el-select>
                </el-form-item>
                <el-form-item label="日期范围">
                  <el-date-picker
                    v-model="transFilter.dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="loadTransactions">查询</el-button>
                </el-form-item>
              </el-form>
            </div>

            <el-table :data="transactions" style="width: 100%">
              <el-table-column prop="transNo" label="交易单号" width="180" />
              <el-table-column prop="transDate" label="交易日期" width="150" />
              <el-table-column prop="type" label="交易类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="getTransTypeColor(row.type)" size="small">
                    {{ getTransTypeText(row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="quantity" label="数量" width="120">
                <template #default="{ row }">
                  <span :class="row.type === 'inbound' ? 'text-success' : 'text-danger'">
                    {{ row.type === 'inbound' ? '+' : '-' }}{{ row.quantity }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="beforeQty" label="交易前库存" width="120" />
              <el-table-column prop="afterQty" label="交易后库存" width="120" />
              <el-table-column prop="operator" label="操作人" width="100" />
              <el-table-column prop="remark" label="备注" min-width="150" />
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="{ row }">
                  <el-button type="text" @click="viewTransaction(row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 附件信息 -->
        <el-tab-pane label="附件信息" name="attachment">
          <div class="tab-content">
            <el-upload
              class="upload-demo"
              drag
              action="/api/upload"
              :file-list="fileList"
              multiple
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  支持上传图片、PDF、Word、Excel等格式文件，单个文件不超过10MB
                </div>
              </template>
            </el-upload>

            <div class="file-list" style="margin-top: 20px">
              <h4>已上传文件</h4>
              <el-table :data="attachments" style="width: 100%">
                <el-table-column prop="fileName" label="文件名" min-width="200" />
                <el-table-column prop="fileType" label="类型" width="100">
                  <template #default="{ row }">
                    <el-tag size="small">{{ row.fileType }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="fileSize" label="大小" width="100" />
                <el-table-column prop="uploadTime" label="上传时间" width="150" />
                <el-table-column prop="uploader" label="上传人" width="100" />
                <el-table-column label="操作" width="150">
                  <template #default="{ row }">
                    <el-button type="text" @click="previewFile(row)">预览</el-button>
                    <el-button type="text" @click="downloadFile(row)">下载</el-button>
                    <el-button type="text" @click="deleteFile(row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Edit,
  Printer,
  Download,
  ArrowDown,
  UploadFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'

const route = useRoute()
const router = useRouter()

// 当前标签页
const activeTab = ref('stock')

// 交易筛选
const transFilter = reactive({
  type: '',
  dateRange: []
})

// 物料数据
const materialData = ref({
  id: '1',
  materialCode: 'MAT001',
  materialName: '标准螺丝 M8*20',
  categoryName: '机械件',
  specification: 'M8*20',
  unit: '个',
  brand: 'FastenerPro',
  description: '不锈钢标准螺丝，规格M8*20，适用于一般机械装配',
  status: 'active',
  
  // 库存信息
  stockQty: 15000,
  availableQty: 12000,
  safetyStock: 1000,
  minStock: 500,
  maxStock: 20000,
  reorderPoint: 2000,
  reorderQty: 5000,
  abcClass: 'B',
  
  // 价格信息
  unitPrice: 0.50,
  lastPurchasePrice: 0.48,
  averageCost: 0.49,
  
  // 批次管理
  isBatchManaged: true,
  requiresQC: true,
  qcPlan: '抽检方案A',
  samplingRate: 10,
  qcStandard: 'GB/T 5782-2016',
  
  // 主供应商
  mainSupplier: {
    code: 'SUP001',
    name: '标准件供应商A',
    contact: '张经理',
    phone: '138-0000-0001',
    leadTime: 7,
    moq: 1000,
    price: 0.48,
    rating: 4
  }
})

// 库存分布数据
const stockDistribution = ref([
  {
    warehouseName: '主仓库',
    areaName: '存储区A',
    locationCode: 'A01-001',
    batchNo: 'B202501001',
    quantity: 5000,
    status: 'normal',
    expiryDate: '2026-01-15'
  },
  {
    warehouseName: '主仓库',
    areaName: '存储区A',
    locationCode: 'A01-002',
    batchNo: 'B202501002',
    quantity: 3000,
    status: 'normal',
    expiryDate: '2026-01-20'
  },
  {
    warehouseName: '主仓库',
    areaName: '拣货区B',
    locationCode: 'B01-001',
    batchNo: 'B202412001',
    quantity: 2000,
    status: 'normal',
    expiryDate: '2025-12-15'
  }
])

// 价格历史
const priceHistory = ref([
  {
    date: '2025-01-15',
    type: 'purchase',
    oldPrice: 0.50,
    newPrice: 0.48,
    changeRate: -4.0,
    operator: '采购员A',
    remark: '批量采购优惠'
  },
  {
    date: '2024-12-20',
    type: 'adjust',
    oldPrice: 0.45,
    newPrice: 0.50,
    changeRate: 11.1,
    operator: '管理员',
    remark: '市场价格调整'
  }
])

// 备选供应商
const alternativeSuppliers = ref([
  {
    code: 'SUP002',
    name: '标准件供应商B',
    price: 0.52,
    leadTime: 10,
    moq: 2000,
    rating: 3
  },
  {
    code: 'SUP003',
    name: '标准件供应商C',
    price: 0.46,
    leadTime: 15,
    moq: 5000,
    rating: 4
  }
])

// 批次列表
const batchList = ref([
  {
    batchNo: 'B202501001',
    productionDate: '2025-01-01',
    expiryDate: '2026-01-01',
    remainDays: 365,
    quantity: 5000,
    availableQty: 4500,
    status: 'normal',
    qualityStatus: 'qualified'
  },
  {
    batchNo: 'B202501002',
    productionDate: '2025-01-05',
    expiryDate: '2026-01-05',
    remainDays: 369,
    quantity: 3000,
    availableQty: 3000,
    status: 'normal',
    qualityStatus: 'qualified'
  },
  {
    batchNo: 'B202412001',
    productionDate: '2024-12-15',
    expiryDate: '2025-12-15',
    remainDays: 330,
    quantity: 2000,
    availableQty: 1500,
    status: 'normal',
    qualityStatus: 'qualified'
  }
])

// 质检记录
const qualityRecords = ref([
  {
    date: '2025-01-15',
    batchNo: 'B202501001',
    inspector: '质检员A',
    sampleQty: 500,
    result: 'qualified',
    defectRate: 0.2,
    remark: '外观检查合格，尺寸符合标准'
  },
  {
    date: '2025-01-05',
    batchNo: 'B202501002',
    inspector: '质检员B',
    sampleQty: 300,
    result: 'qualified',
    defectRate: 0.5,
    remark: '抽检合格'
  }
])

// 交易记录
const transactions = ref([
  {
    transNo: 'IN202501180001',
    transDate: '2025-01-18 10:30:00',
    type: 'inbound',
    quantity: 5000,
    beforeQty: 10000,
    afterQty: 15000,
    operator: '仓管员A',
    remark: '采购入库'
  },
  {
    transNo: 'OUT202501170002',
    transDate: '2025-01-17 14:20:00',
    type: 'outbound',
    quantity: 2000,
    beforeQty: 12000,
    afterQty: 10000,
    operator: '仓管员B',
    remark: '生产领料'
  },
  {
    transNo: 'TRF202501160003',
    transDate: '2025-01-16 09:15:00',
    type: 'transfer',
    quantity: 1000,
    beforeQty: 13000,
    afterQty: 12000,
    operator: '仓管员C',
    remark: '调拨至分仓'
  }
])

// 附件列表
const fileList = ref([])
const attachments = ref([
  {
    fileName: '物料规格书.pdf',
    fileType: 'PDF',
    fileSize: '2.5MB',
    uploadTime: '2025-01-10 10:30',
    uploader: '管理员'
  },
  {
    fileName: '质检报告.docx',
    fileType: 'Word',
    fileSize: '1.2MB',
    uploadTime: '2025-01-15 14:20',
    uploader: '质检员'
  }
])

// 图表引用
const priceChartRef = ref()

// 计算库存百分比
const getStockPercentage = () => {
  return Math.round((materialData.value.stockQty / materialData.value.maxStock) * 100)
}

// 获取库存颜色
const getStockColor = (percentage: number) => {
  if (percentage < 20) return '#f56c6c'
  if (percentage < 50) return '#e6a23c'
  return '#67c23a'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap = {
    active: '启用',
    inactive: '停用',
    draft: '草稿'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap = {
    active: 'success',
    inactive: 'info',
    draft: 'warning'
  }
  return typeMap[status] || ''
}

// 获取批次状态类型
const getBatchStatusType = (status: string) => {
  const typeMap = {
    normal: 'success',
    locked: 'warning',
    expired: 'danger'
  }
  return typeMap[status] || ''
}

// 获取批次状态文本
const getBatchStatusText = (status: string) => {
  const statusMap = {
    normal: '正常',
    locked: '锁定',
    expired: '过期'
  }
  return statusMap[status] || status
}

// 获取交易类型颜色
const getTransTypeColor = (type: string) => {
  const colorMap = {
    inbound: 'success',
    outbound: 'danger',
    transfer: 'warning',
    stocktaking: 'info'
  }
  return colorMap[type] || ''
}

// 获取交易类型文本
const getTransTypeText = (type: string) => {
  const typeMap = {
    inbound: '入库',
    outbound: '出库',
    transfer: '调拨',
    stocktaking: '盘点'
  }
  return typeMap[type] || type
}

// 初始化价格趋势图表
const initPriceChart = () => {
  const chart = echarts.init(priceChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>价格: ¥{c}'
    },
    xAxis: {
      type: 'category',
      data: ['2024-10', '2024-11', '2024-12', '2025-01'],
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [{
      name: '价格',
      type: 'line',
      data: [0.45, 0.46, 0.50, 0.48],
      smooth: true,
      itemStyle: {
        color: '#409eff'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0)' }
        ])
      }
    }]
  }
  
  chart.setOption(option)
  
  // 响应式
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

// 返回列表
const goBack = () => {
  router.push('/basic/material')
}

// 编辑
const handleEdit = () => {
  router.push(`/basic/material/edit/${materialData.value.id}`)
}

// 打印
const handlePrint = () => {
  window.print()
}

// 导出
const handleExport = () => {
  ElMessage.success('正在导出物料详情...')
}

// 复制物料
const handleCopy = () => {
  ElMessage.info('复制物料功能开发中')
}

// 查看历史
const handleHistory = () => {
  ElMessage.info('查看变更历史功能开发中')
}

// 切换状态
const handleToggleStatus = () => {
  const action = materialData.value.status === 'active' ? '停用' : '启用'
  ElMessageBox.confirm(
    `确定要${action}该物料吗？`,
    '确认操作',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    materialData.value.status = materialData.value.status === 'active' ? 'inactive' : 'active'
    ElMessage.success(`${action}成功`)
  })
}

// 删除物料
const handleDelete = () => {
  ElMessageBox.confirm(
    '确定要删除该物料吗？此操作不可恢复。',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
    router.push('/basic/material')
  })
}

// 设为主供应商
const setAsMainSupplier = (supplier: any) => {
  ElMessage.success(`已将${supplier.name}设为主供应商`)
}

// 查看批次详情
const viewBatchDetail = (batch: any) => {
  ElMessage.info(`查看批次 ${batch.batchNo} 详情`)
}

// 批次追溯
const traceBatch = (batch: any) => {
  ElMessage.info(`追溯批次 ${batch.batchNo}`)
}

// 查看质检报告
const viewQCReport = (record: any) => {
  ElMessage.info('查看质检报告')
}

// 加载交易记录
const loadTransactions = () => {
  ElMessage.success('交易记录已刷新')
}

// 查看交易详情
const viewTransaction = (trans: any) => {
  ElMessage.info(`查看交易 ${trans.transNo} 详情`)
}

// 预览文件
const previewFile = (file: any) => {
  ElMessage.info(`预览文件: ${file.fileName}`)
}

// 下载文件
const downloadFile = (file: any) => {
  ElMessage.success(`正在下载: ${file.fileName}`)
}

// 删除文件
const deleteFile = (file: any) => {
  ElMessageBox.confirm(
    `确定要删除文件"${file.fileName}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('文件已删除')
  })
}

// 页面加载
onMounted(() => {
  // 获取物料ID
  const materialId = route.params.id
  if (materialId) {
    // 加载物料数据
    console.log('Loading material:', materialId)
  }
  
  // 初始化图表
  setTimeout(() => {
    if (priceChartRef.value) {
      initPriceChart()
    }
  }, 100)
})
</script>

<style scoped lang="scss">
.material-detail {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-left,
    .header-center,
    .header-actions {
      display: flex;
      align-items: center;
    }
    
    .page-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #1f2937;
    }
    
    .header-actions {
      gap: 12px;
    }
  }
  
  .info-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .header-title {
        font-size: 16px;
        font-weight: 600;
      }
    }
    
    .info-row {
      margin-bottom: 16px;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
      
      .info-label {
        font-size: 12px;
        color: #6b7280;
        margin-bottom: 4px;
      }
      
      .info-value {
        font-size: 14px;
        color: #1f2937;
        font-weight: 500;
      }
    }
  }
  
  .detail-card {
    .tab-content {
      padding: 20px 0;
    }
    
    .stat-card {
      .stat-footer {
        margin-top: 16px;
        
        .stat-desc {
          display: block;
          margin-top: 8px;
          font-size: 12px;
          color: #6b7280;
        }
      }
    }
    
    .price-card {
      .price-item {
        text-align: center;
        padding: 20px;
        
        .price-label {
          display: block;
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        
        .price-value {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
        }
      }
    }
    
    .stock-distribution,
    .price-history,
    .supplier-alternatives,
    .quality-records,
    .file-list {
      h4 {
        margin: 0 0 16px 0;
        font-size: 16px;
        font-weight: 600;
        color: #1f2937;
      }
    }
    
    .transaction-filter {
      margin-bottom: 20px;
      padding: 16px;
      background-color: #f9fafb;
      border-radius: 8px;
    }
    
    .text-success {
      color: #16a34a;
    }
    
    .text-danger {
      color: #dc2626;
    }
    
    .text-warning {
      color: #d97706;
    }
  }
}
</style>