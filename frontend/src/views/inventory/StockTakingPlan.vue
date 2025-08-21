<template>
  <div class="stocktaking-plan-container">
    <!-- 盘点管理总览 -->
    <el-card class="overview-card">
      <div class="overview-header">
        <h4>盘点管理总览</h4>
        <div class="header-actions">
          <el-button type="primary" @click="planDialogVisible = true" :icon="Plus">
            新建盘点计划
          </el-button>
          <el-button type="success" @click="handleQuickPlan" :icon="Timer">
            快速盘点
          </el-button>
        </div>
      </div>

      <!-- 盘点统计 -->
      <div class="stocktaking-statistics">
        <el-row :gutter="20">
          <el-col :span="6" v-for="stat in stocktakingStatistics" :key="stat.type">
            <div class="stat-item" :class="`stat-${stat.type}`">
              <div class="stat-icon">
                <el-icon :size="24">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-trend" v-if="stat.trend">
                  <span :class="stat.trendClass">{{ stat.trend }}</span>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 查询筛选 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true" class="filter-form">
        <el-form-item label="盘点状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="计划中" value="planning" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="盘点类型">
          <el-select v-model="filterForm.type" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="全盘" value="full" />
            <el-option label="循环盘点" value="cycle" />
            <el-option label="抽盘" value="random" />
            <el-option label="动盘" value="dynamic" />
            <el-option label="零盘" value="zero" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="仓库">
          <el-select v-model="filterForm.warehouseId" placeholder="全部仓库" clearable style="width: 150px">
            <el-option label="主仓库" value="1" />
            <el-option label="原料仓" value="2" />
            <el-option label="成品仓" value="3" />
            <el-option label="备件仓" value="4" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="计划时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">查询</el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 盘点计划列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <h4>盘点计划列表</h4>
        <div class="table-actions">
          <el-button @click="handleExport" :icon="Download">导出</el-button>
          <el-button type="warning" @click="handleBatchProcess" :icon="Operation">
            批量操作
          </el-button>
        </div>
      </div>

      <el-table 
        :data="filteredPlans" 
        v-loading="loading" 
        border 
        stripe
        @selection-change="handleSelectionChange"
        :row-class-name="getRowClassName"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand" width="40">
          <template #default="{ row }">
            <div class="plan-detail">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="盘点范围">{{ row.scope }}</el-descriptions-item>
                <el-descriptions-item label="责任人">{{ row.supervisor }}</el-descriptions-item>
                <el-descriptions-item label="参与人员">{{ row.participants.join(', ') }}</el-descriptions-item>
                <el-descriptions-item label="预计工时">{{ row.estimatedHours }}小时</el-descriptions-item>
                <el-descriptions-item label="预计完成">{{ row.estimatedEndTime }}</el-descriptions-item>
                <el-descriptions-item label="创建时间">{{ row.createTime }}</el-descriptions-item>
                <el-descriptions-item label="备注说明" span="3">{{ row.remark || '无' }}</el-descriptions-item>
              </el-descriptions>

              <div class="progress-section" v-if="row.status === 'ongoing'">
                <h5>盘点进度</h5>
                <el-progress :percentage="row.progress" :status="getProgressStatus(row.progress)">
                  <template #default="{ percentage }">
                    <span class="percentage-value">{{ percentage }}%</span>
                  </template>
                </el-progress>
                <div class="progress-detail">
                  <span>已盘点：{{ row.completedCount }}/{{ row.totalCount }} 项</span>
                  <span>差异数：{{ row.varianceCount }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="planNo" label="计划编号" width="140" fixed="left" />
        <el-table-column prop="planName" label="计划名称" min-width="180" show-overflow-tooltip />
        
        <el-table-column prop="type" label="盘点类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="planStartTime" label="计划开始" width="160" />
        <el-table-column prop="planEndTime" label="计划结束" width="160" />
        
        <el-table-column prop="progress" label="进度" width="120" align="center">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.progress" 
              :status="getProgressStatus(row.progress)"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="supervisor" label="责任人" width="100" />
        
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'planning'" type="success" link @click="handleStartPlan(row)">
              开始
            </el-button>
            <el-button v-if="row.status === 'ongoing'" type="warning" link @click="handlePausePlan(row)">
              暂停
            </el-button>
            <el-button v-if="row.status === 'paused'" type="primary" link @click="handleResumePlan(row)">
              继续
            </el-button>
            <el-button type="info" link @click="handleViewDetail(row)">详情</el-button>
            <el-button type="primary" link @click="handleEditPlan(row)" :disabled="row.status === 'ongoing'">
              编辑
            </el-button>
            <el-dropdown>
              <el-button type="info" link>
                更多<el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleGenerateTask(row)">生成任务</el-dropdown-item>
                  <el-dropdown-item @click="handleAssignPersonnel(row)">人员分配</el-dropdown-item>
                  <el-dropdown-item @click="handleViewReport(row)" divided>查看报表</el-dropdown-item>
                  <el-dropdown-item @click="handleDeletePlan(row)" divided>删除计划</el-dropdown-item>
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

    <!-- 新建/编辑盘点计划对话框 -->
    <el-dialog v-model="planDialogVisible" :title="isEditMode ? '编辑盘点计划' : '新建盘点计划'" width="800px">
      <el-form :model="planForm" :rules="planRules" ref="planFormRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划名称" prop="planName">
              <el-input v-model="planForm.planName" placeholder="请输入计划名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="盘点类型" prop="type">
              <el-select v-model="planForm.type" placeholder="请选择盘点类型" style="width: 100%">
                <el-option label="全盘" value="full" />
                <el-option label="循环盘点" value="cycle" />
                <el-option label="抽盘" value="random" />
                <el-option label="动盘" value="dynamic" />
                <el-option label="零盘" value="zero" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库选择" prop="warehouseId">
              <el-select v-model="planForm.warehouseId" placeholder="请选择仓库" style="width: 100%" @change="handleWarehouseChange">
                <el-option label="主仓库" value="1" />
                <el-option label="原料仓" value="2" />
                <el-option label="成品仓" value="3" />
                <el-option label="备件仓" value="4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库区选择">
              <el-select v-model="planForm.areaIds" placeholder="请选择库区" multiple style="width: 100%">
                <el-option v-for="area in availableAreas" :key="area" :label="`${area}区`" :value="area" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="盘点范围" prop="scopeType">
          <el-radio-group v-model="planForm.scopeType">
            <el-radio label="all">全部物料</el-radio>
            <el-radio label="category">按分类</el-radio>
            <el-radio label="abc">按ABC分类</el-radio>
            <el-radio label="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="planForm.scopeType === 'category'" label="物料分类">
          <el-cascader
            v-model="planForm.categoryIds"
            :options="categoryOptions"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            placeholder="请选择物料分类"
            multiple
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item v-if="planForm.scopeType === 'abc'" label="ABC分类">
          <el-checkbox-group v-model="planForm.abcCategories">
            <el-checkbox label="A">A类物料</el-checkbox>
            <el-checkbox label="B">B类物料</el-checkbox>
            <el-checkbox label="C">C类物料</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item v-if="planForm.scopeType === 'custom'" label="物料编码">
          <el-input 
            type="textarea" 
            v-model="planForm.materialCodes" 
            :rows="3"
            placeholder="请输入物料编码，多个用逗号分隔"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划开始时间" prop="planStartTime">
              <el-date-picker
                v-model="planForm.planStartTime"
                type="datetime"
                placeholder="选择开始时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划结束时间" prop="planEndTime">
              <el-date-picker
                v-model="planForm.planEndTime"
                type="datetime"
                placeholder="选择结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="责任人" prop="supervisor">
              <el-select v-model="planForm.supervisor" placeholder="请选择责任人" style="width: 100%">
                <el-option label="张三" value="张三" />
                <el-option label="李四" value="李四" />
                <el-option label="王五" value="王五" />
                <el-option label="赵六" value="赵六" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参与人员">
              <el-select v-model="planForm.participants" placeholder="请选择参与人员" multiple style="width: 100%">
                <el-option label="张三" value="张三" />
                <el-option label="李四" value="李四" />
                <el-option label="王五" value="王五" />
                <el-option label="赵六" value="赵六" />
                <el-option label="钱七" value="钱七" />
                <el-option label="孙八" value="孙八" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="盘点方式">
          <el-checkbox-group v-model="planForm.methods">
            <el-checkbox label="barcode">条码盘点</el-checkbox>
            <el-checkbox label="blind">盲盘</el-checkbox>
            <el-checkbox label="photo">拍照确认</el-checkbox>
            <el-checkbox label="double">复盘确认</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="备注说明">
          <el-input 
            type="textarea" 
            v-model="planForm.remark" 
            :rows="3"
            placeholder="请输入备注说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="planDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePlan" :loading="saveLoading">
          {{ isEditMode ? '更新' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 盘点详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="盘点计划详情" width="1000px">
      <div v-if="currentPlan">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="计划编号">{{ currentPlan.planNo }}</el-descriptions-item>
              <el-descriptions-item label="计划名称">{{ currentPlan.planName }}</el-descriptions-item>
              <el-descriptions-item label="盘点类型">{{ getTypeName(currentPlan.type) }}</el-descriptions-item>
              <el-descriptions-item label="仓库">{{ currentPlan.warehouseName }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="getStatusTagType(currentPlan.status)">
                  {{ getStatusName(currentPlan.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="进度">{{ currentPlan.progress }}%</el-descriptions-item>
              <el-descriptions-item label="计划时间">
                {{ currentPlan.planStartTime }} 至 {{ currentPlan.planEndTime }}
              </el-descriptions-item>
              <el-descriptions-item label="责任人">{{ currentPlan.supervisor }}</el-descriptions-item>
              <el-descriptions-item label="参与人员">{{ currentPlan.participants.join(', ') }}</el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>

          <el-tab-pane label="盘点任务" name="tasks">
            <el-table :data="stocktakingTasks" border>
              <el-table-column prop="taskNo" label="任务编号" width="120" />
              <el-table-column prop="assignee" label="分配人员" width="100" />
              <el-table-column prop="area" label="盘点区域" width="100" />
              <el-table-column prop="materialCount" label="物料数量" width="100" align="right" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getTaskStatusType(row.status)" size="small">
                    {{ getTaskStatusName(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="progress" label="进度" width="120">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" />
                </template>
              </el-table-column>
              <el-table-column prop="startTime" label="开始时间" width="160" />
              <el-table-column prop="endTime" label="结束时间" width="160" />
            </el-table>
          </el-tab-pane>

          <el-tab-pane label="执行记录" name="records">
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in executionRecords"
                :key="index"
                :timestamp="record.time"
                :type="getRecordType(record.type)"
                placement="top"
              >
                <div class="record-content">
                  <div class="record-title">{{ record.title }}</div>
                  <div class="record-description">{{ record.description }}</div>
                  <div class="record-operator">操作人：{{ record.operator }}</div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </el-tab-pane>
        </el-tabs>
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
  Timer,
  Search,
  Refresh,
  Download,
  Operation,
  ArrowDown,
  DocumentChecked,
  Clock,
  CircleCheck,
  Warning
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const activeTab = ref('basic')

const planDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEditMode = ref(false)
const currentPlan = ref<any>(null)
const selectedPlans = ref<any[]>([])

const planFormRef = ref()

// 筛选表单
const filterForm = reactive({
  status: '',
  type: '',
  warehouseId: '',
  dateRange: []
})

// 盘点计划表单
const planForm = reactive({
  planName: '',
  type: '',
  warehouseId: '',
  areaIds: [],
  scopeType: 'all',
  categoryIds: [],
  abcCategories: [],
  materialCodes: '',
  planStartTime: '',
  planEndTime: '',
  supervisor: '',
  participants: [],
  methods: ['barcode'],
  remark: ''
})

const planRules = {
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择盘点类型', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  scopeType: [{ required: true, message: '请选择盘点范围', trigger: 'change' }],
  planStartTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  planEndTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  supervisor: [{ required: true, message: '请选择责任人', trigger: 'change' }]
}

// 统计数据
const stocktakingStatistics = ref([
  {
    type: 'total',
    label: '总计划数',
    value: '28',
    icon: 'DocumentChecked',
    trend: null
  },
  {
    type: 'ongoing',
    label: '进行中',
    value: '8',
    icon: 'Clock',
    trend: '+3',
    trendClass: 'trend-up'
  },
  {
    type: 'completed',
    label: '已完成',
    value: '18',
    icon: 'CircleCheck',
    trend: '+5',
    trendClass: 'trend-up'
  },
  {
    type: 'pending',
    label: '待处理差异',
    value: '2',
    icon: 'Warning',
    trend: '-1',
    trendClass: 'trend-down'
  }
])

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

// 盘点计划数据
const plansData = ref([
  {
    id: '1',
    planNo: 'ST202401001',
    planName: '2024年第一季度全盘',
    type: 'full',
    warehouseName: '主仓库',
    status: 'completed',
    planStartTime: '2024-01-15 08:00',
    planEndTime: '2024-01-17 18:00',
    progress: 100,
    supervisor: '张三',
    participants: ['李四', '王五', '赵六'],
    scope: '全部物料',
    estimatedHours: 48,
    estimatedEndTime: '2024-01-17 18:00',
    createTime: '2024-01-10 10:30:00',
    completedCount: 1256,
    totalCount: 1256,
    varianceCount: 23,
    remark: '季度例行全盘'
  },
  {
    id: '2',
    planNo: 'ST202401002',
    planName: 'A类物料循环盘点',
    type: 'cycle',
    warehouseName: '主仓库',
    status: 'ongoing',
    planStartTime: '2024-01-18 09:00',
    planEndTime: '2024-01-19 17:00',
    progress: 65,
    supervisor: '李四',
    participants: ['王五', '赵六'],
    scope: 'A类物料',
    estimatedHours: 16,
    estimatedEndTime: '2024-01-19 17:00',
    createTime: '2024-01-16 14:20:00',
    completedCount: 156,
    totalCount: 240,
    varianceCount: 8,
    remark: '高价值物料重点盘点'
  },
  {
    id: '3',
    planNo: 'ST202401003',
    planName: '原料仓抽盘检查',
    type: 'random',
    warehouseName: '原料仓',
    status: 'planning',
    planStartTime: '2024-01-20 08:00',
    planEndTime: '2024-01-20 16:00',
    progress: 0,
    supervisor: '王五',
    participants: ['赵六', '钱七'],
    scope: '随机抽选10%物料',
    estimatedHours: 8,
    estimatedEndTime: '2024-01-20 16:00',
    createTime: '2024-01-18 11:45:00',
    completedCount: 0,
    totalCount: 85,
    varianceCount: 0,
    remark: '质量抽检配套盘点'
  },
  {
    id: '4',
    planNo: 'ST202401004',
    planName: '零库存物料盘点',
    type: 'zero',
    warehouseName: '成品仓',
    status: 'paused',
    planStartTime: '2024-01-17 13:00',
    planEndTime: '2024-01-18 12:00',
    progress: 30,
    supervisor: '赵六',
    participants: ['钱七'],
    scope: '零库存物料',
    estimatedHours: 6,
    estimatedEndTime: '2024-01-18 12:00',
    createTime: '2024-01-16 16:30:00',
    completedCount: 12,
    totalCount: 40,
    varianceCount: 2,
    remark: '系统异常暂停'
  }
])

// 盘点任务数据
const stocktakingTasks = ref([
  {
    taskNo: 'TASK001',
    assignee: '李四',
    area: 'A区',
    materialCount: 120,
    status: 'completed',
    progress: 100,
    startTime: '2024-01-18 09:00',
    endTime: '2024-01-18 12:30'
  },
  {
    taskNo: 'TASK002',
    assignee: '王五',
    area: 'B区',
    materialCount: 85,
    status: 'ongoing',
    progress: 70,
    startTime: '2024-01-18 09:15',
    endTime: ''
  },
  {
    taskNo: 'TASK003',
    assignee: '赵六',
    area: 'C区',
    materialCount: 95,
    status: 'pending',
    progress: 0,
    startTime: '',
    endTime: ''
  }
])

// 执行记录数据
const executionRecords = ref([
  {
    time: '2024-01-18 14:30:00',
    type: 'success',
    title: 'A区盘点完成',
    description: '李四完成A区盘点，共120件物料，发现3处差异',
    operator: '李四'
  },
  {
    time: '2024-01-18 09:15:00',
    type: 'info',
    title: '开始执行盘点',
    description: 'A类物料循环盘点正式开始',
    operator: '系统'
  },
  {
    time: '2024-01-18 09:00:00',
    type: 'primary',
    title: '盘点计划启动',
    description: '盘点计划ST202401002启动，负责人：李四',
    operator: '张三'
  }
])

// 计算属性
const availableAreas = computed(() => {
  if (!planForm.warehouseId) return []
  const areaMap: Record<string, string[]> = {
    '1': ['A', 'B', 'C'],
    '2': ['A', 'B'],
    '3': ['C', 'D'],
    '4': ['D', 'E']
  }
  return areaMap[planForm.warehouseId] || []
})

const filteredPlans = computed(() => {
  let filtered = plansData.value
  
  if (filterForm.status) {
    filtered = filtered.filter(plan => plan.status === filterForm.status)
  }
  
  if (filterForm.type) {
    filtered = filtered.filter(plan => plan.type === filterForm.type)
  }
  
  if (filterForm.warehouseId) {
    filtered = filtered.filter(plan => plan.warehouseName === getWarehouseName(filterForm.warehouseId))
  }
  
  return filtered
})

// 方法
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    total.value = filteredPlans.value.length
    ElMessage.success('查询完成')
  }, 800)
}

const handleReset = () => {
  Object.keys(filterForm).forEach(key => {
    if (key === 'dateRange') {
      filterForm[key] = []
    } else {
      filterForm[key] = ''
    }
  })
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('盘点计划数据导出成功')
}

const handleBatchProcess = () => {
  if (selectedPlans.value.length === 0) {
    ElMessage.warning('请先选择要操作的计划')
    return
  }
  ElMessage.success(`批量处理${selectedPlans.value.length}个计划`)
}

const handleSelectionChange = (selection: any[]) => {
  selectedPlans.value = selection
}

const handleQuickPlan = () => {
  // 预设快速盘点参数
  Object.assign(planForm, {
    planName: `快速盘点_${new Date().toISOString().slice(0, 10)}`,
    type: 'random',
    warehouseId: '1',
    scopeType: 'abc',
    abcCategories: ['A'],
    planStartTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
    planEndTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' '),
    supervisor: '张三',
    methods: ['barcode', 'blind']
  })
  planDialogVisible.value = true
}

const handleStartPlan = (plan: any) => {
  ElMessageBox.confirm(`确定要开始盘点计划 "${plan.planName}" 吗？`, '开始确认').then(() => {
    plan.status = 'ongoing'
    plan.progress = 5
    ElMessage.success('盘点计划已开始')
  })
}

const handlePausePlan = (plan: any) => {
  ElMessageBox.confirm(`确定要暂停盘点计划 "${plan.planName}" 吗？`, '暂停确认').then(() => {
    plan.status = 'paused'
    ElMessage.success('盘点计划已暂停')
  })
}

const handleResumePlan = (plan: any) => {
  ElMessageBox.confirm(`确定要继续盘点计划 "${plan.planName}" 吗？`, '继续确认').then(() => {
    plan.status = 'ongoing'
    ElMessage.success('盘点计划已继续')
  })
}

const handleViewDetail = (plan: any) => {
  currentPlan.value = plan
  detailDialogVisible.value = true
}

const handleEditPlan = (plan: any) => {
  isEditMode.value = true
  currentPlan.value = plan
  Object.assign(planForm, {
    planName: plan.planName,
    type: plan.type,
    warehouseId: getWarehouseId(plan.warehouseName),
    supervisor: plan.supervisor,
    participants: plan.participants,
    planStartTime: plan.planStartTime,
    planEndTime: plan.planEndTime,
    remark: plan.remark
  })
  planDialogVisible.value = true
}

const handleGenerateTask = (plan: any) => {
  ElMessage.success(`为计划 "${plan.planName}" 生成盘点任务`)
}

const handleAssignPersonnel = (plan: any) => {
  ElMessage.info(`分配计划 "${plan.planName}" 的人员`)
}

const handleViewReport = (plan: any) => {
  router.push(`/inventory/stocktaking-report/${plan.id}`)
}

const handleDeletePlan = (plan: any) => {
  ElMessageBox.confirm(`确定要删除盘点计划 "${plan.planName}" 吗？`, '删除确认', {
    type: 'warning'
  }).then(() => {
    const index = plansData.value.findIndex(item => item.id === plan.id)
    if (index > -1) {
      plansData.value.splice(index, 1)
    }
    ElMessage.success('盘点计划删除成功')
  })
}

const handleWarehouseChange = () => {
  planForm.areaIds = []
}

const handleSavePlan = () => {
  planFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      saveLoading.value = true
      
      setTimeout(() => {
        saveLoading.value = false
        planDialogVisible.value = false
        
        if (isEditMode.value) {
          ElMessage.success('盘点计划更新成功')
        } else {
          plansData.value.push({
            id: Date.now().toString(),
            planNo: `ST${Date.now()}`,
            ...planForm,
            warehouseName: getWarehouseName(planForm.warehouseId),
            status: 'planning',
            progress: 0,
            createTime: new Date().toLocaleString(),
            completedCount: 0,
            totalCount: 100,
            varianceCount: 0,
            estimatedHours: 8,
            estimatedEndTime: planForm.planEndTime,
            scope: getScopeDescription()
          })
          ElMessage.success('盘点计划创建成功')
        }
        
        // 重置表单
        resetPlanForm()
      }, 1000)
    }
  })
}

const resetPlanForm = () => {
  Object.assign(planForm, {
    planName: '',
    type: '',
    warehouseId: '',
    areaIds: [],
    scopeType: 'all',
    categoryIds: [],
    abcCategories: [],
    materialCodes: '',
    planStartTime: '',
    planEndTime: '',
    supervisor: '',
    participants: [],
    methods: ['barcode'],
    remark: ''
  })
  isEditMode.value = false
}

const getScopeDescription = () => {
  switch (planForm.scopeType) {
    case 'all':
      return '全部物料'
    case 'category':
      return '按分类选择'
    case 'abc':
      return `${planForm.abcCategories.join('、')}类物料`
    case 'custom':
      return '自定义物料'
    default:
      return ''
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
    full: 'danger',
    cycle: 'warning',
    random: 'success',
    dynamic: 'info',
    zero: 'primary'
  }
  return typeMap[type] || ''
}

const getTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    full: '全盘',
    cycle: '循环盘点',
    random: '抽盘',
    dynamic: '动盘',
    zero: '零盘'
  }
  return nameMap[type] || type
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    planning: 'info',
    ongoing: 'warning',
    completed: 'success',
    paused: 'warning',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

const getStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    planning: '计划中',
    ongoing: '进行中',
    completed: '已完成',
    paused: '已暂停',
    cancelled: '已取消'
  }
  return nameMap[status] || status
}

const getTaskStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    ongoing: 'warning',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

const getTaskStatusName = (status: string) => {
  const nameMap: Record<string, string> = {
    pending: '待开始',
    ongoing: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return nameMap[status] || status
}

const getProgressStatus = (progress: number) => {
  if (progress === 100) return 'success'
  if (progress >= 80) return 'warning'
  return 'primary'
}

const getRowClassName = ({ row }: any) => {
  return `plan-row-${row.status}`
}

const getRecordType = (type: string) => {
  const typeMap: Record<string, string> = {
    primary: 'primary',
    success: 'success',
    info: 'info',
    warning: 'warning',
    error: 'danger'
  }
  return typeMap[type] || 'primary'
}

// 生命周期
onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.stocktaking-plan-container {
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
    
    .stocktaking-statistics {
      .stat-item {
        display: flex;
        align-items: center;
        padding: $spacing-lg;
        border-radius: $border-radius-base;
        color: white;
        
        &.stat-total {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        &.stat-ongoing {
          background: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%);
          color: #2d3436;
        }
        
        &.stat-completed {
          background: linear-gradient(135deg, #00b894 0%, #00cec9 100%);
        }
        
        &.stat-pending {
          background: linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%);
          color: #2d3436;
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
            margin-bottom: $spacing-xs;
            opacity: 0.9;
          }
          
          .stat-trend {
            font-size: $font-size-sm;
            
            &.trend-up {
              color: #00b894;
            }
            
            &.trend-down {
              color: #e17055;
            }
          }
        }
      }
    }
  }
  
  .filter-card,
  .table-card {
    margin-bottom: $spacing-lg;
    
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
  }
  
  .plan-detail {
    padding: $spacing-md;
    background-color: $bg-color;
    border-radius: $border-radius-base;
    
    .progress-section {
      margin-top: $spacing-lg;
      
      h5 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }
      
      .progress-detail {
        margin-top: $spacing-sm;
        display: flex;
        justify-content: space-between;
        font-size: $font-size-sm;
        color: $text-secondary;
      }
    }
  }
  
  .record-content {
    .record-title {
      font-weight: 500;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }
    
    .record-description {
      color: $text-secondary;
      margin-bottom: $spacing-xs;
    }
    
    .record-operator {
      color: $text-disabled;
      font-size: $font-size-sm;
    }
  }
  
  .percentage-value {
    font-weight: bold;
    color: $primary-color;
  }
  
  :deep(.plan-row-planning) {
    background-color: #f0f9ff;
  }
  
  :deep(.plan-row-ongoing) {
    background-color: #fff7e6;
  }
  
  :deep(.plan-row-completed) {
    background-color: #f6ffed;
  }
  
  :deep(.plan-row-paused) {
    background-color: #fff2e8;
  }
  
  :deep(.plan-row-cancelled) {
    background-color: #fff2f0;
  }
  
  .pagination {
    margin-top: $spacing-lg;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .stocktaking-plan-container {
    padding: $spacing-md;
    
    .overview-header,
    .table-header {
      flex-direction: column;
      gap: $spacing-md;
      align-items: stretch;
    }
    
    .stocktaking-statistics {
      .el-col {
        margin-bottom: $spacing-md;
      }
    }
  }
}
</style>