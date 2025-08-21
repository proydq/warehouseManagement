<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">质检管理</h2>
      <p class="description">对入库物料进行质量检验，确保入库物料符合质量标准</p>
    </div>
    
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="质检单号">
          <el-input
            v-model="searchForm.qcNo"
            placeholder="请输入质检单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="入库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入入库单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="质检状态">
          <el-select
            v-model="searchForm.qcStatus"
            placeholder="请选择质检状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待质检" value="pending" />
            <el-option label="质检中" value="checking" />
            <el-option label="已完成" value="completed" />
            <el-option label="免检" value="exempt" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="质检结果">
          <el-select
            v-model="searchForm.qcResult"
            placeholder="请选择质检结果"
            clearable
            style="width: 120px"
          >
            <el-option label="合格" value="pass" />
            <el-option label="不合格" value="fail" />
            <el-option label="让步接收" value="concession" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 质检统计 -->
    <el-row :gutter="20" class="qc-stats">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon :size="24"><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ qcStats.pending }}</div>
              <div class="stat-label">待质检</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon checking">
              <el-icon :size="24"><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ qcStats.checking }}</div>
              <div class="stat-label">质检中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pass">
              <el-icon :size="24"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ qcStats.pass }}</div>
              <div class="stat-label">今日合格</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon fail">
              <el-icon :size="24"><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ qcStats.fail }}</div>
              <div class="stat-label">今日不合格</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 质检列表 -->
    <div class="table-wrapper">
      <div class="table-header">
        <div class="table-title">
          <span>质检任务列表</span>
          <el-tag type="info" size="small">共 {{ total }} 条</el-tag>
        </div>
        <div class="table-actions">
          <el-button
            type="primary"
            icon="Plus"
            @click="handleCreateQc"
          >
            新建质检单
          </el-button>
        </div>
      </div>
      
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
      >
        <el-table-column
          prop="qcNo"
          label="质检单号"
          width="160"
          fixed="left"
        >
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">
              {{ row.qcNo }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column
          prop="orderNo"
          label="入库单号"
          width="160"
        >
          <template #default="{ row }">
            <el-link type="primary" @click="handleViewOrder(row)">
              {{ row.orderNo }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="qcStatus" label="质检状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getQcStatusTagType(row.qcStatus)" size="small">
              {{ getQcStatusText(row.qcStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="qcResult" label="质检结果" width="100" align="center">
          <template #default="{ row }">
            <el-tag
              v-if="row.qcResult"
              :type="getQcResultTagType(row.qcResult)"
              size="small"
            >
              {{ getQcResultText(row.qcResult) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="qcType" label="质检方式" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getQcTypeTagType(row.qcType)" size="small">
              {{ getQcTypeText(row.qcType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="supplierName" label="供应商" width="150" show-overflow-tooltip />
        
        <el-table-column prop="materialCount" label="物料种类" width="100" align="center">
          <template #default="{ row }">
            {{ row.materialCount }}种
          </template>
        </el-table-column>
        
        <el-table-column prop="sampleQuantity" label="抽检数量" width="100" align="right">
          <template #default="{ row }">
            {{ row.sampleQuantity.toLocaleString() }}
          </template>
        </el-table-column>
        
        <el-table-column prop="passRate" label="合格率" width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.passRate !== null" :class="getPassRateClass(row.passRate)">
              {{ row.passRate }}%
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="qcPerson" label="质检员" width="100" />
        
        <el-table-column prop="createTime" label="创建时间" width="160" align="center" />
        
        <el-table-column prop="completeTime" label="完成时间" width="160" align="center">
          <template #default="{ row }">
            {{ row.completeTime || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button
              type="text"
              icon="View"
              @click="handleView(row)"
            >
              查看
            </el-button>
            
            <el-button
              v-if="['pending', 'checking'].includes(row.qcStatus)"
              type="text"
              icon="MagicStick"
              @click="handleQualityCheck(row)"
            >
              质检
            </el-button>
            
            <el-button
              v-if="row.qcStatus === 'completed'"
              type="text"
              icon="Document"
              @click="handleGenerateReport(row)"
            >
              报告
            </el-button>
            
            <el-button
              v-if="row.qcStatus === 'completed'"
              type="text"
              icon="Printer"
              @click="handlePrint(row)"
            >
              打印
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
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
    </div>
    
    <!-- 质检对话框 -->
    <el-dialog
      v-model="qcDialogVisible"
      title="质量检验"
      width="1200px"
      :before-close="handleCloseQcDialog"
    >
      <div v-if="currentQcTask">
        <!-- 质检单基本信息 -->
        <el-card class="qc-info">
          <template #header>
            <span>质检单信息</span>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="质检单号">{{ currentQcTask.qcNo }}</el-descriptions-item>
            <el-descriptions-item label="入库单号">{{ currentQcTask.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="供应商">{{ currentQcTask.supplierName }}</el-descriptions-item>
            <el-descriptions-item label="质检方式">{{ getQcTypeText(currentQcTask.qcType) }}</el-descriptions-item>
            <el-descriptions-item label="质检员">{{ currentQcTask.qcPerson }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ currentQcTask.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <!-- 质检项目明细 -->
        <el-card class="qc-details">
          <template #header>
            <span>质检项目明细</span>
          </template>
          
          <el-table :data="qcDetails" border>
            <el-table-column type="index" label="序号" width="60" align="center" />
            
            <el-table-column prop="materialCode" label="物料编码" width="120" />
            
            <el-table-column prop="materialName" label="物料名称" width="180" />
            
            <el-table-column prop="batchNo" label="批次号" width="120" />
            
            <el-table-column prop="checkQuantity" label="抽检数量" width="100" align="right" />
            
            <el-table-column label="外观检查" width="120">
              <template #default="{ row }">
                <el-select v-model="row.appearanceCheck" placeholder="选择" size="small">
                  <el-option label="合格" value="pass" />
                  <el-option label="不合格" value="fail" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="尺寸检测" width="120">
              <template #default="{ row }">
                <el-select v-model="row.dimensionCheck" placeholder="选择" size="small">
                  <el-option label="合格" value="pass" />
                  <el-option label="不合格" value="fail" />
                  <el-option label="免检" value="exempt" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="功能测试" width="120">
              <template #default="{ row }">
                <el-select v-model="row.functionTest" placeholder="选择" size="small">
                  <el-option label="合格" value="pass" />
                  <el-option label="不合格" value="fail" />
                  <el-option label="免检" value="exempt" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="合格数量" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.passQuantity"
                  :min="0"
                  :max="row.checkQuantity"
                  size="small"
                  style="width: 100%"
                  @change="calculatePassRate(row)"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="合格率" width="100" align="center">
              <template #default="{ row }">
                <span :class="getPassRateClass(row.passRate)">
                  {{ row.passRate || 0 }}%
                </span>
              </template>
            </el-table-column>
            
            <el-table-column label="不合格原因" width="150">
              <template #default="{ row }">
                <el-input
                  v-model="row.failReason"
                  placeholder="不合格原因"
                  size="small"
                  :disabled="row.passRate === 100"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="处理方式" width="120">
              <template #default="{ row }">
                <el-select
                  v-model="row.handleMethod"
                  placeholder="选择"
                  size="small"
                  :disabled="row.passRate === 100"
                >
                  <el-option label="退货" value="return" />
                  <el-option label="返工" value="rework" />
                  <el-option label="报废" value="scrap" />
                  <el-option label="让步接收" value="concession" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="备注" width="150">
              <template #default="{ row }">
                <el-input v-model="row.qcRemark" placeholder="备注" size="small" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- 质检结论 -->
        <el-card class="qc-conclusion">
          <template #header>
            <span>质检结论</span>
          </template>
          
          <el-form :model="qcForm" :rules="qcRules" label-width="120px">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="总体结论" prop="overallResult">
                  <el-select v-model="qcForm.overallResult" placeholder="请选择" style="width: 100%">
                    <el-option label="合格" value="pass" />
                    <el-option label="不合格" value="fail" />
                    <el-option label="让步接收" value="concession" />
                  </el-select>
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="质检员">
                  <el-input v-model="qcForm.qcPerson" placeholder="质检员姓名" />
                </el-form-item>
              </el-col>
              
              <el-col :span="8">
                <el-form-item label="质检日期">
                  <el-date-picker
                    v-model="qcForm.qcDate"
                    type="date"
                    placeholder="选择日期"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-form-item label="质检意见">
              <el-input
                v-model="qcForm.qcOpinion"
                type="textarea"
                :rows="3"
                placeholder="请输入质检意见"
              />
            </el-form-item>
            
            <el-form-item label="改进建议">
              <el-input
                v-model="qcForm.improvement"
                type="textarea"
                :rows="2"
                placeholder="请输入改进建议（可选）"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </div>
      
      <template #footer>
        <el-button @click="qcDialogVisible = false">取消</el-button>
        <el-button @click="saveQcDraft">保存草稿</el-button>
        <el-button type="primary" @click="completeQc" :loading="qcLoading">
          完成质检
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import dayjs from 'dayjs'
import {
  Clock,
  Loading,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const qcDialogVisible = ref(false)
const qcLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  qcNo: '',
  orderNo: '',
  qcStatus: '',
  qcResult: ''
})

// 分页参数
const pagination = reactive({
  current: 1,
  size: 20
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const currentQcTask = ref(null as any)
const qcDetails = ref([])

// 质检统计
const qcStats = reactive({
  pending: 8,
  checking: 2,
  pass: 45,
  fail: 3
})

// 质检表单
const qcForm = reactive({
  overallResult: '',
  qcPerson: '',
  qcDate: dayjs().format('YYYY-MM-DD'),
  qcOpinion: '',
  improvement: ''
})

const qcRules: FormRules = {
  overallResult: [{ required: true, message: '请选择总体结论', trigger: 'change' }]
}

// 模拟数据
const mockData = computed(() => [
  {
    id: '1',
    qcNo: 'QC20241218001',
    orderNo: 'PUR20241218001',
    qcStatus: 'pending',
    qcResult: null,
    qcType: 'sampling',
    supplierName: '北京供应商A',
    materialCount: 3,
    sampleQuantity: 50,
    passRate: null,
    qcPerson: '质检员A',
    createTime: '2024-12-18 09:30:00',
    completeTime: null
  },
  {
    id: '2',
    qcNo: 'QC20241218002',
    orderNo: 'PRD20241218002',
    qcStatus: 'checking',
    qcResult: null,
    qcType: 'full',
    supplierName: '-',
    materialCount: 2,
    sampleQuantity: 100,
    passRate: null,
    qcPerson: '质检员B',
    createTime: '2024-12-18 10:15:00',
    completeTime: null
  },
  {
    id: '3',
    qcNo: 'QC20241218003',
    orderNo: 'TRF20241218003',
    qcStatus: 'completed',
    qcResult: 'pass',
    qcType: 'exempt',
    supplierName: '-',
    materialCount: 1,
    sampleQuantity: 0,
    passRate: 100,
    qcPerson: '质检员C',
    createTime: '2024-12-18 08:45:00',
    completeTime: '2024-12-18 11:30:00'
  }
])

// 模拟质检明细
const mockQcDetails = [
  {
    materialCode: 'MT001',
    materialName: '钢板A',
    batchNo: 'B20241218001',
    checkQuantity: 20,
    appearanceCheck: '',
    dimensionCheck: '',
    functionTest: '',
    passQuantity: 0,
    passRate: 0,
    failReason: '',
    handleMethod: '',
    qcRemark: ''
  },
  {
    materialCode: 'MT002',
    materialName: '钢管B',
    batchNo: 'B20241218002',
    checkQuantity: 30,
    appearanceCheck: '',
    dimensionCheck: '',
    functionTest: '',
    passQuantity: 0,
    passRate: 0,
    failReason: '',
    handleMethod: '',
    qcRemark: ''
  }
]

// 质检状态标签类型
const getQcStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    checking: '',
    completed: 'success',
    exempt: 'info'
  }
  return types[status] || 'info'
}

// 质检状态文本
const getQcStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待质检',
    checking: '质检中',
    completed: '已完成',
    exempt: '免检'
  }
  return texts[status] || status
}

// 质检结果标签类型
const getQcResultTagType = (result: string) => {
  const types: Record<string, string> = {
    pass: 'success',
    fail: 'danger',
    concession: 'warning'
  }
  return types[result] || 'info'
}

// 质检结果文本
const getQcResultText = (result: string) => {
  const texts: Record<string, string> = {
    pass: '合格',
    fail: '不合格',
    concession: '让步接收'
  }
  return texts[result] || result
}

// 质检方式标签类型
const getQcTypeTagType = (type: string) => {
  const types: Record<string, string> = {
    full: 'danger',
    sampling: '',
    exempt: 'info'
  }
  return types[type] || 'info'
}

// 质检方式文本
const getQcTypeText = (type: string) => {
  const texts: Record<string, string> = {
    full: '全检',
    sampling: '抽检',
    exempt: '免检'
  }
  return texts[type] || type
}

// 合格率样式
const getPassRateClass = (passRate: number) => {
  if (passRate >= 95) return 'text-success'
  if (passRate >= 85) return 'text-warning'
  return 'text-danger'
}

// 计算合格率
const calculatePassRate = (row: any) => {
  if (row.checkQuantity > 0) {
    row.passRate = Math.round((row.passQuantity / row.checkQuantity) * 100)
  } else {
    row.passRate = 0
  }
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    let filteredData = [...mockData.value]
    
    if (searchForm.qcNo) {
      filteredData = filteredData.filter(item => 
        item.qcNo.toLowerCase().includes(searchForm.qcNo.toLowerCase())
      )
    }
    
    if (searchForm.orderNo) {
      filteredData = filteredData.filter(item => 
        item.orderNo.toLowerCase().includes(searchForm.orderNo.toLowerCase())
      )
    }
    
    if (searchForm.qcStatus) {
      filteredData = filteredData.filter(item => item.qcStatus === searchForm.qcStatus)
    }
    
    if (searchForm.qcResult) {
      filteredData = filteredData.filter(item => item.qcResult === searchForm.qcResult)
    }
    
    total.value = filteredData.length
    
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    tableData.value = filteredData.slice(start, end)
  } catch (error) {
    ElMessage.error('数据加载失败')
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
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = ''
  })
  pagination.current = 1
  loadData()
}

// 新建质检单
const handleCreateQc = () => {
  ElMessage.success('新建质检单功能开发中...')
}

// 查看
const handleView = (row: any) => {
  router.push(`/inbound/qc/view/${row.id}`)
}

// 查看入库单
const handleViewOrder = (row: any) => {
  router.push(`/inbound/view/${row.orderId}`)
}

// 质检
const handleQualityCheck = (row: any) => {
  currentQcTask.value = row
  qcDetails.value = [...mockQcDetails]
  qcForm.qcPerson = row.qcPerson
  qcDialogVisible.value = true
}

// 生成报告
const handleGenerateReport = (row: any) => {
  ElMessage.success('生成报告功能开发中...')
}

// 打印
const handlePrint = (row: any) => {
  ElMessage.success('打印功能开发中...')
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
  loadData()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadData()
}

// 关闭质检对话框
const handleCloseQcDialog = (done: Function) => {
  ElMessageBox.confirm('确定要关闭吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '继续编辑',
    type: 'warning'
  }).then(() => {
    done()
  }).catch(() => {
    // 取消关闭
  })
}

// 保存质检草稿
const saveQcDraft = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('草稿保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 完成质检
const completeQc = async () => {
  // 验证质检结果
  const hasResult = qcDetails.value.some(item => 
    item.appearanceCheck || item.dimensionCheck || item.functionTest
  )
  if (!hasResult) {
    ElMessage.warning('请至少完成一项质检内容')
    return
  }
  
  if (!qcForm.overallResult) {
    ElMessage.warning('请选择总体结论')
    return
  }
  
  qcLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('质检完成')
    qcDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('质检提交失败')
  } finally {
    qcLoading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.qc-stats {
  margin-bottom: $spacing-lg;
  
  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      
      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: $spacing-md;
        
        &.pending {
          background-color: #fef0e8;
          color: #e6a23c;
        }
        
        &.checking {
          background-color: #e8f4fd;
          color: #409eff;
        }
        
        &.pass {
          background-color: #e8f8f0;
          color: #67c23a;
        }
        
        &.fail {
          background-color: #fde8e8;
          color: #f56c6c;
        }
      }
      
      .stat-info {
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: $text-primary;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: $font-size-sm;
          color: $text-secondary;
        }
      }
    }
  }
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-md;
  
  .table-title {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: $font-size-lg;
    font-weight: 500;
    color: $text-primary;
  }
  
  .table-actions {
    display: flex;
    gap: $spacing-sm;
  }
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.qc-info,
.qc-details,
.qc-conclusion {
  margin-bottom: $spacing-lg;
}

// 响应式设计
@media (max-width: 768px) {
  .qc-stats .el-col {
    margin-bottom: $spacing-md;
  }
  
  .table-header {
    flex-direction: column;
    align-items: stretch;
    gap: $spacing-sm;
    
    .table-actions {
      justify-content: center;
    }
  }
}
</style>