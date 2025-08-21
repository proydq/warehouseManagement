<template>
  <div class="inventory-alerts-container">
    <!-- 预警概览卡片 -->
    <el-card class="alerts-overview-card">
      <div class="overview-header">
        <h4>库存预警概览</h4>
        <div class="header-actions">
          <el-button type="primary" @click="ruleDialogVisible = true" :icon="Plus">
            新增预警规则
          </el-button>
          <el-button type="success" @click="handleBatchProcess" :icon="Operation">
            批量处理
          </el-button>
        </div>
      </div>

      <!-- 预警统计 -->
      <div class="alert-statistics">
        <el-row :gutter="20">
          <el-col :span="6" v-for="stat in alertStatistics" :key="stat.type">
            <div class="alert-stat-item" :class="`alert-${stat.type}`">
              <div class="stat-icon">
                <el-icon :size="28">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stat.count }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-trend" :class="stat.trendClass">
                  <el-icon><component :is="stat.trendIcon" /></el-icon>
                  {{ stat.trend }}
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 预警规则管理 -->
    <el-card class="rules-management-card">
      <div class="card-header">
        <h4>预警规则管理</h4>
        <el-switch 
          v-model="autoMonitoring" 
          active-text="自动监控开启"
          inactive-text="自动监控关闭"
          @change="handleMonitoringChange"
        />
      </div>

      <el-table :data="alertRules" border stripe>
        <el-table-column prop="ruleName" label="规则名称" width="180" />
        <el-table-column prop="ruleType" label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getRuleTypeTagType(row.ruleType)" size="small">
              {{ getRuleTypeName(row.ruleType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scope" label="适用范围" width="150" />
        <el-table-column prop="threshold" label="预警阈值" width="120" align="center" />
        <el-table-column prop="notifyMethod" label="通知方式" width="120">
          <template #default="{ row }">
            <el-tag v-for="method in row.notifyMethod" :key="method" size="small" style="margin-right: 4px;">
              {{ getNotifyMethodName(method) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch 
              v-model="row.enabled" 
              @change="handleRuleToggle(row)"
              :disabled="!autoMonitoring"
            />
          </template>
        </el-table-column>
        <el-table-column prop="lastTrigger" label="最后触发" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditRule(row)">编辑</el-button>
            <el-button type="info" link @click="handleTestRule(row)">测试</el-button>
            <el-button type="danger" link @click="handleDeleteRule(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 当前预警列表 -->
    <el-card class="current-alerts-card">
      <div class="card-header">
        <h4>当前预警</h4>
        <div class="header-actions">
          <el-radio-group v-model="alertFilter" @change="handleFilterChange">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="low_stock">库存不足</el-radio-button>
            <el-radio-button label="overstock">库存过量</el-radio-button>
            <el-radio-button label="expiry">即将过期</el-radio-button>
            <el-radio-button label="quality">质量问题</el-radio-button>
          </el-radio-group>
          <el-button @click="handleRefreshAlerts" :icon="Refresh">刷新</el-button>
        </div>
      </div>

      <el-table 
        :data="filteredAlerts" 
        v-loading="loading" 
        border 
        stripe
        @selection-change="handleSelectionChange"
        :row-class-name="getAlertRowClass"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand" width="40">
          <template #default="{ row }">
            <div class="alert-detail">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="触发规则">{{ row.ruleName }}</el-descriptions-item>
                <el-descriptions-item label="当前库存">{{ row.currentStock }}</el-descriptions-item>
                <el-descriptions-item label="安全库存">{{ row.safetyStock }}</el-descriptions-item>
                <el-descriptions-item label="预警详情" span="3">{{ row.alertDetail }}</el-descriptions-item>
              </el-descriptions>
              
              <div class="suggestion-section" v-if="row.suggestions.length > 0">
                <h5>系统建议：</h5>
                <ul>
                  <li v-for="suggestion in row.suggestions" :key="suggestion">{{ suggestion }}</li>
                </ul>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="alertLevel" label="级别" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getAlertLevelType(row.alertLevel)" size="small">
              {{ getAlertLevelName(row.alertLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="materialCode" label="物料编码" width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        
        <el-table-column prop="alertType" label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getRuleTypeTagType(row.alertType)" size="small">
              {{ getRuleTypeName(row.alertType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="currentStock" label="当前库存" width="100" align="right">
          <template #default="{ row }">
            <span :class="getStockClass(row.currentStock, row.safetyStock)">
              {{ row.currentStock }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="triggerTime" label="触发时间" width="160" />
        
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="success" link @click="handleProcessAlert(row)" :disabled="row.status === 'processed'">
              处理
            </el-button>
            <el-button type="warning" link @click="handleGenerateReplenishment(row)">
              补货建议
            </el-button>
            <el-button type="info" link @click="handleIgnoreAlert(row)" :disabled="row.status === 'ignored'">
              忽略
            </el-button>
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

    <!-- 预警规则对话框 -->
    <el-dialog v-model="ruleDialogVisible" :title="isEditRule ? '编辑预警规则' : '新增预警规则'" width="700px">
      <el-form :model="ruleForm" :rules="ruleRules" ref="ruleFormRef" label-width="120px">
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="ruleForm.ruleName" placeholder="请输入规则名称" />
        </el-form-item>
        
        <el-form-item label="预警类型" prop="ruleType">
          <el-select v-model="ruleForm.ruleType" placeholder="请选择预警类型" style="width: 100%">
            <el-option label="库存不足" value="low_stock" />
            <el-option label="库存过量" value="overstock" />
            <el-option label="即将过期" value="expiry" />
            <el-option label="质量问题" value="quality" />
            <el-option label="长期滞销" value="slow_moving" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="适用范围" prop="scope">
          <el-radio-group v-model="ruleForm.scopeType">
            <el-radio label="all">全部物料</el-radio>
            <el-radio label="category">物料分类</el-radio>
            <el-radio label="warehouse">指定仓库</el-radio>
            <el-radio label="material">特定物料</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="范围配置" v-if="ruleForm.scopeType !== 'all'">
          <el-select 
            v-model="ruleForm.scopeValue" 
            :placeholder="getScopePlaceholder(ruleForm.scopeType)" 
            style="width: 100%"
            multiple
            v-if="ruleForm.scopeType !== 'material'"
          >
            <el-option 
              v-for="option in getScopeOptions(ruleForm.scopeType)" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
          <el-input 
            v-else
            v-model="ruleForm.materialCodes"
            type="textarea"
            placeholder="请输入物料编码，多个用逗号分隔"
            :rows="3"
          />
        </el-form-item>
        
        <el-form-item label="预警阈值" prop="threshold">
          <div class="threshold-config">
            <template v-if="ruleForm.ruleType === 'low_stock'">
              <el-input-number 
                v-model="ruleForm.threshold.minStock" 
                :min="0" 
                controls-position="right"
                placeholder="最小库存量"
              />
              <span class="threshold-unit">件 或低于安全库存的</span>
              <el-input-number 
                v-model="ruleForm.threshold.percentage" 
                :min="0" 
                :max="100"
                controls-position="right"
                placeholder="百分比"
              />
              <span class="threshold-unit">%</span>
            </template>
            
            <template v-else-if="ruleForm.ruleType === 'overstock'">
              <span class="threshold-label">超过最大库存量</span>
              <el-input-number 
                v-model="ruleForm.threshold.maxStock" 
                :min="0" 
                controls-position="right"
                placeholder="最大库存量"
              />
              <span class="threshold-unit">件</span>
            </template>
            
            <template v-else-if="ruleForm.ruleType === 'expiry'">
              <span class="threshold-label">距离过期还有</span>
              <el-input-number 
                v-model="ruleForm.threshold.days" 
                :min="1" 
                :max="365"
                controls-position="right"
                placeholder="天数"
              />
              <span class="threshold-unit">天</span>
            </template>
            
            <template v-else-if="ruleForm.ruleType === 'slow_moving'">
              <span class="threshold-label">库龄超过</span>
              <el-input-number 
                v-model="ruleForm.threshold.ageDays" 
                :min="1" 
                controls-position="right"
                placeholder="天数"
              />
              <span class="threshold-unit">天且周转率低于</span>
              <el-input-number 
                v-model="ruleForm.threshold.turnoverRate" 
                :min="0" 
                :precision="2"
                :step="0.1"
                controls-position="right"
                placeholder="周转率"
              />
            </template>
          </div>
        </el-form-item>
        
        <el-form-item label="通知方式" prop="notifyMethod">
          <el-checkbox-group v-model="ruleForm.notifyMethod">
            <el-checkbox label="system">系统通知</el-checkbox>
            <el-checkbox label="email">邮件通知</el-checkbox>
            <el-checkbox label="sms">短信通知</el-checkbox>
            <el-checkbox label="weixin">微信通知</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <el-form-item label="通知频率" prop="notifyFrequency">
          <el-select v-model="ruleForm.notifyFrequency" placeholder="请选择通知频率">
            <el-option label="立即通知" value="immediate" />
            <el-option label="每小时一次" value="hourly" />
            <el-option label="每天一次" value="daily" />
            <el-option label="每周一次" value="weekly" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="启用状态">
          <el-switch v-model="ruleForm.enabled" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRule" :loading="saveLoading">
          {{ isEditRule ? '更新' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 补货建议对话框 -->
    <el-dialog v-model="replenishmentDialogVisible" title="补货建议" width="800px">
      <div v-if="currentAlert">
        <el-descriptions :column="2" border style="margin-bottom: 20px">
          <el-descriptions-item label="物料编码">{{ currentAlert.materialCode }}</el-descriptions-item>
          <el-descriptions-item label="物料名称">{{ currentAlert.materialName }}</el-descriptions-item>
          <el-descriptions-item label="当前库存">{{ currentAlert.currentStock }}</el-descriptions-item>
          <el-descriptions-item label="安全库存">{{ currentAlert.safetyStock }}</el-descriptions-item>
        </el-descriptions>

        <div class="replenishment-calculation">
          <h4>智能补货计算</h4>
          <el-form :model="replenishmentForm" label-width="140px">
            <el-form-item label="预计销售周期(天)">
              <el-input-number 
                v-model="replenishmentForm.salesCycle" 
                :min="1" 
                :max="365"
                @change="calculateReplenishment"
                controls-position="right"
                style="width: 200px"
              />
            </el-form-item>
            
            <el-form-item label="平均日销量">
              <el-input-number 
                v-model="replenishmentForm.avgDailySales" 
                :min="0" 
                :precision="2"
                @change="calculateReplenishment"
                controls-position="right"
                style="width: 200px"
              />
            </el-form-item>
            
            <el-form-item label="安全系数">
              <el-input-number 
                v-model="replenishmentForm.safetyFactor" 
                :min="1" 
                :max="3"
                :precision="1"
                :step="0.1"
                @change="calculateReplenishment"
                controls-position="right"
                style="width: 200px"
              />
            </el-form-item>
          </el-form>

          <div class="calculation-result">
            <h5>补货建议：</h5>
            <el-alert 
              :title="`建议补货数量：${replenishmentResult.quantity} 件`"
              type="success"
              show-icon
              :closable="false"
            />
            <div class="calculation-detail">
              <p><strong>计算依据：</strong></p>
              <p>预计需求量 = 平均日销量 × 销售周期 = {{ replenishmentForm.avgDailySales }} × {{ replenishmentForm.salesCycle }} = {{ replenishmentResult.demand }}</p>
              <p>安全库存需求 = 安全库存 × 安全系数 = {{ currentAlert.safetyStock }} × {{ replenishmentForm.safetyFactor }} = {{ replenishmentResult.safetyDemand }}</p>
              <p>补货数量 = 预计需求量 + 安全库存需求 - 当前库存 = {{ replenishmentResult.demand }} + {{ replenishmentResult.safetyDemand }} - {{ currentAlert.currentStock }} = {{ replenishmentResult.quantity }}</p>
            </div>
          </div>

          <div class="supplier-suggestion" v-if="replenishmentResult.suppliers.length > 0">
            <h5>推荐供应商：</h5>
            <el-table :data="replenishmentResult.suppliers" border size="small">
              <el-table-column prop="name" label="供应商名称" />
              <el-table-column prop="price" label="单价" align="right">
                <template #default="{ row }">
                  ¥{{ row.price.toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column prop="leadTime" label="交货周期" align="center">
                <template #default="{ row }">
                  {{ row.leadTime }}天
                </template>
              </el-table-column>
              <el-table-column prop="reliability" label="可靠性" align="center">
                <template #default="{ row }">
                  <el-rate v-model="row.reliability" disabled />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="{ row }">
                  <el-button type="primary" link @click="handleCreatePurchase(row)">
                    创建采购申请
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="replenishmentDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleConfirmReplenishment">确认补货建议</el-button>
      </template>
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
  Refresh,
  Warning,
  TrendCharts,
  ArrowUp,
  ArrowDown,
  Clock,
  CircleCheck
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const autoMonitoring = ref(true)
const alertFilter = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const ruleDialogVisible = ref(false)
const replenishmentDialogVisible = ref(false)
const isEditRule = ref(false)
const currentAlert = ref<any>(null)
const selectedAlerts = ref<any[]>([])

const ruleFormRef = ref()

// 预警统计
const alertStatistics = ref([
  {
    type: 'critical',
    label: '紧急预警',
    count: 12,
    trend: '2↑',
    trendClass: 'trend-up',
    trendIcon: 'ArrowUp',
    icon: 'Warning'
  },
  {
    type: 'warning',
    label: '警告预警',
    count: 28,
    trend: '5↓',
    trendClass: 'trend-down',
    trendIcon: 'ArrowDown',
    icon: 'Clock'
  },
  {
    type: 'info',
    label: '提醒预警',
    count: 45,
    trend: '8↑',
    trendClass: 'trend-up',
    trendIcon: 'ArrowUp',
    icon: 'TrendCharts'
  },
  {
    type: 'resolved',
    label: '已处理',
    count: 156,
    trend: '12↑',
    trendClass: 'trend-up',
    trendIcon: 'ArrowUp',
    icon: 'CircleCheck'
  }
])

// 预警规则表单
const ruleForm = reactive({
  ruleName: '',
  ruleType: '',
  scopeType: 'all',
  scopeValue: [],
  materialCodes: '',
  threshold: {
    minStock: 0,
    percentage: 20,
    maxStock: 0,
    days: 30,
    ageDays: 90,
    turnoverRate: 1.0
  },
  notifyMethod: ['system'],
  notifyFrequency: 'daily',
  enabled: true
})

const ruleRules = {
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  ruleType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  notifyMethod: [{ required: true, message: '请选择通知方式', trigger: 'change' }]
}

// 补货建议表单
const replenishmentForm = reactive({
  salesCycle: 30,
  avgDailySales: 10,
  safetyFactor: 1.2
})

// 预警规则数据
const alertRules = ref([
  {
    id: '1',
    ruleName: '通用低库存预警',
    ruleType: 'low_stock',
    scope: '全部物料',
    threshold: '低于安全库存20%',
    notifyMethod: ['system', 'email'],
    enabled: true,
    lastTrigger: '2024-01-18 14:30:00'
  },
  {
    id: '2',
    ruleName: '电子元件过期预警',
    ruleType: 'expiry',
    scope: '电子器件分类',
    threshold: '30天内过期',
    notifyMethod: ['system', 'sms'],
    enabled: true,
    lastTrigger: '2024-01-17 09:15:00'
  },
  {
    id: '3',
    ruleName: '包材库存过量预警',
    ruleType: 'overstock',
    scope: '包装材料分类',
    threshold: '超过最大库存1000件',
    notifyMethod: ['system'],
    enabled: false,
    lastTrigger: '2024-01-15 16:20:00'
  }
])

// 当前预警数据
const alertsData = ref([
  {
    id: '1',
    alertLevel: 'critical',
    materialCode: 'MAT001',
    materialName: '高强度钢板',
    warehouseName: '主仓库',
    alertType: 'low_stock',
    currentStock: 85,
    safetyStock: 200,
    triggerTime: '2024-01-18 14:30:00',
    status: 'pending',
    ruleName: '通用低库存预警',
    alertDetail: '当前库存85件，低于安全库存200件的20%（160件），建议立即补货',
    suggestions: [
      '建议补货数量：300-400件',
      '预计补货周期：7-10天',
      '推荐供应商：钢材有限公司（价格优势）'
    ]
  },
  {
    id: '2',
    alertLevel: 'warning',
    materialCode: 'MAT002',
    materialName: '电子元件IC-001',
    warehouseName: '成品仓',
    alertType: 'expiry',
    currentStock: 1200,
    safetyStock: 500,
    triggerTime: '2024-01-18 09:15:00',
    status: 'pending',
    ruleName: '电子元件过期预警',
    alertDetail: '批次BATCH002将在25天后过期，库存1200件',
    suggestions: [
      '优先出库该批次产品',
      '联系客户加快出货',
      '考虑促销处理'
    ]
  },
  {
    id: '3',
    alertLevel: 'info',
    materialCode: 'MAT003',
    materialName: '包装纸箱',
    warehouseName: '原料仓',
    alertType: 'overstock',
    currentStock: 2800,
    safetyStock: 1000,
    triggerTime: '2024-01-17 16:45:00',
    status: 'ignored',
    ruleName: '包材库存过量预警',
    alertDetail: '当前库存2800件，超过建议最大库存2000件',
    suggestions: [
      '暂停该物料采购',
      '检查是否有大批量订单需求',
      '考虑调拨到其他仓库'
    ]
  }
])

// 计算属性
const filteredAlerts = computed(() => {
  if (alertFilter.value === 'all') {
    return alertsData.value
  }
  return alertsData.value.filter(alert => alert.alertType === alertFilter.value)
})

const replenishmentResult = computed(() => {
  if (!currentAlert.value) {
    return {
      quantity: 0,
      demand: 0,
      safetyDemand: 0,
      suppliers: []
    }
  }

  const demand = replenishmentForm.avgDailySales * replenishmentForm.salesCycle
  const safetyDemand = Math.round(currentAlert.value.safetyStock * replenishmentForm.safetyFactor)
  const quantity = Math.max(0, demand + safetyDemand - currentAlert.value.currentStock)

  return {
    quantity: Math.round(quantity),
    demand: Math.round(demand),
    safetyDemand,
    suppliers: [
      { name: '钢材有限公司', price: 2750, leadTime: 7, reliability: 4.5 },
      { name: '优质金属供应商', price: 2820, leadTime: 5, reliability: 4.8 },
      { name: '可靠材料商', price: 2680, leadTime: 10, reliability: 4.2 }
    ]
  }
})

// 方法
const handleMonitoringChange = (value: boolean) => {
  ElMessage.success(value ? '自动监控已开启' : '自动监控已关闭')
}

const handleFilterChange = () => {
  currentPage.value = 1
  total.value = filteredAlerts.value.length
}

const handleRefreshAlerts = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('预警数据已刷新')
  }, 800)
}

const handleSelectionChange = (selection: any[]) => {
  selectedAlerts.value = selection
}

const handleBatchProcess = () => {
  if (selectedAlerts.value.length === 0) {
    ElMessage.warning('请先选择要处理的预警')
    return
  }
  ElMessage.success(`批量处理${selectedAlerts.value.length}条预警`)
}

const handleEditRule = (rule: any) => {
  isEditRule.value = true
  // 填充表单数据
  Object.assign(ruleForm, rule)
  ruleDialogVisible.value = true
}

const handleTestRule = (rule: any) => {
  ElMessage.info(`测试规则：${rule.ruleName}`)
}

const handleDeleteRule = (rule: any) => {
  ElMessageBox.confirm(`确定要删除规则 "${rule.ruleName}" 吗？`, '删除确认').then(() => {
    const index = alertRules.value.findIndex(item => item.id === rule.id)
    if (index > -1) {
      alertRules.value.splice(index, 1)
    }
    ElMessage.success('规则删除成功')
  })
}

const handleRuleToggle = (rule: any) => {
  ElMessage.success(`规则 "${rule.ruleName}" 已${rule.enabled ? '启用' : '禁用'}`)
}

const handleSaveRule = () => {
  ruleFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      saveLoading.value = true
      
      setTimeout(() => {
        saveLoading.value = false
        ruleDialogVisible.value = false
        
        if (isEditRule.value) {
          ElMessage.success('规则更新成功')
        } else {
          // 添加新规则
          alertRules.value.push({
            id: Date.now().toString(),
            ...ruleForm,
            lastTrigger: '从未触发'
          })
          ElMessage.success('规则创建成功')
        }
        
        // 重置表单
        Object.assign(ruleForm, {
          ruleName: '',
          ruleType: '',
          scopeType: 'all',
          scopeValue: [],
          materialCodes: '',
          threshold: {
            minStock: 0,
            percentage: 20,
            maxStock: 0,
            days: 30,
            ageDays: 90,
            turnoverRate: 1.0
          },
          notifyMethod: ['system'],
          notifyFrequency: 'daily',
          enabled: true
        })
      }, 1000)
    }
  })
}

const handleProcessAlert = (alert: any) => {
  ElMessageBox.confirm(`确定要处理预警 "${alert.materialName}" 吗？`, '处理确认').then(() => {
    alert.status = 'processed'
    ElMessage.success('预警处理完成')
  })
}

const handleIgnoreAlert = (alert: any) => {
  ElMessageBox.prompt('请输入忽略原因', '忽略预警').then(({ value }) => {
    alert.status = 'ignored'
    ElMessage.success('预警已忽略')
  })
}

const handleGenerateReplenishment = (alert: any) => {
  currentAlert.value = alert
  calculateReplenishment()
  replenishmentDialogVisible.value = true
}

const calculateReplenishment = () => {
  // 触发计算属性重新计算
}

const handleCreatePurchase = (supplier: any) => {
  ElMessage.success(`已为供应商 "${supplier.name}" 创建采购申请`)
}

const handleConfirmReplenishment = () => {
  ElMessage.success('补货建议已确认，已生成采购计划')
  replenishmentDialogVisible.value = false
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

// 辅助方法
const getRuleTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    low_stock: 'danger',
    overstock: 'warning',
    expiry: 'warning',
    quality: 'danger',
    slow_moving: 'info'
  }
  return typeMap[type] || ''
}

const getRuleTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    low_stock: '库存不足',
    overstock: '库存过量',
    expiry: '即将过期',
    quality: '质量问题',
    slow_moving: '长期滞销'
  }
  return nameMap[type] || type
}

const getNotifyMethodName = (method: string) => {
  const nameMap: Record<string, string> = {
    system: '系统',
    email: '邮件',
    sms: '短信',
    weixin: '微信'
  }
  return nameMap[method] || method
}

const getAlertLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    critical: 'danger',
    warning: 'warning',
    info: 'info'
  }
  return typeMap[level] || ''
}

const getAlertLevelName = (level: string) => {
  const nameMap: Record<string, string> = {
    critical: '紧急',
    warning: '警告',
    info: '提醒'
  }
  return nameMap[level] || level
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    processed: 'success',
    ignored: 'info'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    pending: '待处理',
    processed: '已处理',
    ignored: '已忽略'
  }
  return nameMap[status] || status
}

const getStockClass = (current: number, safety: number) => {
  const ratio = current / safety
  if (ratio < 0.5) return 'critical-stock'
  if (ratio < 1) return 'warning-stock'
  return ''
}

const getAlertRowClass = ({ row }: any) => {
  return `alert-row-${row.alertLevel}`
}

const getScopePlaceholder = (scopeType: string) => {
  const placeholderMap: Record<string, string> = {
    category: '请选择物料分类',
    warehouse: '请选择仓库',
    material: '请输入物料编码'
  }
  return placeholderMap[scopeType] || ''
}

const getScopeOptions = (scopeType: string) => {
  const optionsMap: Record<string, any[]> = {
    category: [
      { label: '原材料', value: 'raw' },
      { label: '半成品', value: 'semi' },
      { label: '成品', value: 'finished' }
    ],
    warehouse: [
      { label: '主仓库', value: '1' },
      { label: '原料仓', value: '2' },
      { label: '成品仓', value: '3' }
    ]
  }
  return optionsMap[scopeType] || []
}

// 生命周期
onMounted(() => {
  total.value = alertsData.value.length
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.inventory-alerts-container {
  padding: $spacing-lg;
  
  .alerts-overview-card {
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
    
    .alert-statistics {
      .alert-stat-item {
        display: flex;
        align-items: center;
        padding: $spacing-lg;
        border-radius: $border-radius-base;
        color: white;
        
        &.alert-critical {
          background: linear-gradient(135deg, #f5222d 0%, #ff4d4f 100%);
        }
        
        &.alert-warning {
          background: linear-gradient(135deg, #faad14 0%, #ffc53d 100%);
        }
        
        &.alert-info {
          background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
        }
        
        &.alert-resolved {
          background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
        }
        
        .stat-icon {
          margin-right: $spacing-md;
          opacity: 0.8;
        }
        
        .stat-content {
          flex: 1;
          
          .stat-value {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: $spacing-xs;
          }
          
          .stat-label {
            font-size: $font-size-base;
            margin-bottom: $spacing-xs;
            opacity: 0.9;
          }
          
          .stat-trend {
            font-size: $font-size-sm;
            display: flex;
            align-items: center;
            gap: $spacing-xs;
            
            &.trend-up {
              color: #ffebb3;
            }
            
            &.trend-down {
              color: #c7f7c7;
            }
          }
        }
      }
    }
  }
  
  .rules-management-card,
  .current-alerts-card {
    margin-bottom: $spacing-lg;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;
      
      h4 {
        margin: 0;
        color: $text-primary;
      }
      
      .header-actions {
        display: flex;
        gap: $spacing-sm;
        align-items: center;
      }
    }
  }
  
  .alert-detail {
    padding: $spacing-md;
    background-color: $bg-color;
    border-radius: $border-radius-base;
    
    .suggestion-section {
      margin-top: $spacing-md;
      
      h5 {
        margin-bottom: $spacing-sm;
        color: $text-primary;
      }
      
      ul {
        margin: 0;
        padding-left: $spacing-lg;
        
        li {
          margin-bottom: $spacing-xs;
          color: $text-secondary;
        }
      }
    }
  }
  
  .threshold-config {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    flex-wrap: wrap;
    
    .threshold-label,
    .threshold-unit {
      color: $text-secondary;
      font-size: $font-size-sm;
      white-space: nowrap;
    }
  }
  
  .replenishment-calculation {
    .calculation-result {
      margin: $spacing-lg 0;
      
      h5 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }
      
      .calculation-detail {
        margin-top: $spacing-md;
        padding: $spacing-md;
        background-color: $bg-color;
        border-radius: $border-radius-base;
        
        p {
          margin: $spacing-xs 0;
          font-size: $font-size-sm;
          color: $text-secondary;
        }
      }
    }
    
    .supplier-suggestion {
      margin-top: $spacing-lg;
      
      h5 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }
    }
  }
  
  .critical-stock {
    color: $error-color;
    font-weight: bold;
  }
  
  .warning-stock {
    color: $warning-color;
    font-weight: 500;
  }
  
  :deep(.alert-row-critical) {
    background-color: #fff2f0;
  }
  
  :deep(.alert-row-warning) {
    background-color: #fffbe6;
  }
  
  :deep(.alert-row-info) {
    background-color: #f6ffed;
  }
  
  .pagination {
    margin-top: $spacing-lg;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .inventory-alerts-container {
    padding: $spacing-md;
    
    .overview-header,
    .card-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .alert-statistics {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
    
    .threshold-config {
      flex-direction: column;
      align-items: stretch;
      
      .el-input-number {
        width: 100% !important;
      }
    }
  }
}
</style>