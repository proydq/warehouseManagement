<template>
  <div class="inbound-type-container">
    <!-- 顶部操作栏 -->
    <el-card class="header-card">
      <div class="header-actions">
        <div class="left-actions">
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            新增入库类型
          </el-button>
          <el-button :icon="Upload" @click="handleImport">
            导入
          </el-button>
          <el-button :icon="Download" @click="handleExport">
            导出
          </el-button>
        </div>
        <div class="right-actions">
          <el-input
            v-model="searchText"
            placeholder="搜索类型名称或编码"
            :prefix-icon="Search"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          />
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="code" label="类型编码" width="120" />
        <el-table-column prop="name" label="类型名称" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="prefix" label="单据前缀" width="100" />
        <el-table-column prop="autoApprove" label="自动审核" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.autoApprove"
              @change="handleAutoApproveChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="requireQuality" label="需要质检" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.requireQuality"
              @change="handleRequireQualityChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="primary" link @click="handleView(row)">
              查看
            </el-button>
            <el-button
              :type="row.status === 'active' ? 'warning' : 'success'"
              link
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'active' ? '停用' : '启用' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="类型编码" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入类型编码"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入类型名称" />
        </el-form-item>
        <el-form-item label="单据前缀" prop="prefix">
          <el-input
            v-model="formData.prefix"
            placeholder="如：PO、RK等"
            maxlength="10"
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述信息"
          />
        </el-form-item>
        <el-form-item label="审核设置" prop="approvalSettings">
          <el-checkbox v-model="formData.autoApprove">
            自动审核（入库单创建后自动通过审核）
          </el-checkbox>
        </el-form-item>
        <el-form-item label="质检设置" prop="qualitySettings">
          <el-checkbox v-model="formData.requireQuality">
            需要质检（收货后必须进行质量检验）
          </el-checkbox>
        </el-form-item>
        <el-form-item label="通知设置" prop="notificationSettings">
          <el-checkbox-group v-model="formData.notifications">
            <el-checkbox label="email">邮件通知</el-checkbox>
            <el-checkbox label="sms">短信通知</el-checkbox>
            <el-checkbox label="system">系统通知</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="入库类型详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="类型编码">
          {{ detailData.code }}
        </el-descriptions-item>
        <el-descriptions-item label="类型名称">
          {{ detailData.name }}
        </el-descriptions-item>
        <el-descriptions-item label="单据前缀">
          {{ detailData.prefix }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailData.status === 'active' ? 'success' : 'danger'">
            {{ detailData.status === 'active' ? '启用' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="自动审核">
          <el-tag :type="detailData.autoApprove ? 'success' : 'info'">
            {{ detailData.autoApprove ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="需要质检">
          <el-tag :type="detailData.requireQuality ? 'success' : 'info'">
            {{ detailData.requireQuality ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">
          {{ detailData.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ detailData.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ detailData.updateTime }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ detailData.remark || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Plus,
  Search,
  Upload,
  Download,
  Files
} from '@element-plus/icons-vue'
import { useInboundTypeStore, type InboundType } from '@/stores/inboundType'

const inboundTypeStore = useInboundTypeStore()

// 响应式数据
const loading = ref(false)
const submitLoading = ref(false)
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedRows = ref<InboundType[]>([])

const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEdit = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑入库类型' : '新增入库类型')

const formRef = ref<FormInstance>()
const formData = reactive<Partial<InboundType>>({
  code: '',
  name: '',
  description: '',
  prefix: '',
  autoApprove: false,
  requireQuality: false,
  notifications: [],
  status: 'active',
  remark: ''
})

const detailData = ref<Partial<InboundType>>({})

// 表单验证规则
const formRules: FormRules = {
  code: [
    { required: true, message: '请输入类型编码', trigger: 'blur' },
    { min: 2, max: 20, message: '编码长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入类型名称', trigger: 'blur' },
    { min: 2, max: 50, message: '名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  prefix: [
    { required: true, message: '请输入单据前缀', trigger: 'blur' },
    { min: 2, max: 10, message: '前缀长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 表格数据 - 使用store中的数据
const tableData = computed(() => inboundTypeStore.inboundTypes)

// 方法
const handleSearch = () => {
  loading.value = true
  // 模拟搜索
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  searchText.value = ''
  currentPage.value = 1
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  Object.keys(formData).forEach(key => {
    if (key === 'status') {
      formData[key as keyof typeof formData] = 'active' as any
    } else if (key === 'notifications') {
      formData[key as keyof typeof formData] = [] as any
    } else if (key === 'autoApprove' || key === 'requireQuality') {
      formData[key as keyof typeof formData] = false as any
    } else {
      formData[key as keyof typeof formData] = '' as any
    }
  })
  dialogVisible.value = true
}

const handleEdit = (row: InboundType) => {
  isEdit.value = true
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleView = (row: InboundType) => {
  detailData.value = row
  detailDialogVisible.value = true
}

const handleDelete = (row: InboundType) => {
  ElMessageBox.confirm(
    `确定要删除入库类型"${row.name}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    if (inboundTypeStore.deleteType(row.id)) {
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

const handleToggleStatus = (row: InboundType) => {
  const action = row.status === 'active' ? '停用' : '启用'
  ElMessageBox.confirm(
    `确定要${action}入库类型"${row.name}"吗？`,
    `${action}确认`,
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    inboundTypeStore.updateType(row.id, { status: newStatus })
    ElMessage.success(`${action}成功`)
  }).catch(() => {
    // 取消操作
  })
}

const handleAutoApproveChange = (row: InboundType) => {
  inboundTypeStore.updateType(row.id, { autoApprove: row.autoApprove })
  ElMessage.success(`已${row.autoApprove ? '开启' : '关闭'}自动审核`)
}

const handleRequireQualityChange = (row: InboundType) => {
  inboundTypeStore.updateType(row.id, { requireQuality: row.requireQuality })
  ElMessage.success(`已${row.requireQuality ? '开启' : '关闭'}质检要求`)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitLoading.value = true
    
    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (isEdit.value) {
      // 编辑
      inboundTypeStore.updateType(formData.id!, formData)
      ElMessage.success('编辑成功')
    } else {
      // 新增
      inboundTypeStore.addType(formData as Omit<InboundType, 'id' | 'createTime' | 'updateTime'>)
      ElMessage.success('新增成功')
    }
    
    dialogVisible.value = false
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

const handleImport = () => {
  ElMessage.info('导入功能开发中...')
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

const handleSelectionChange = (rows: InboundType[]) => {
  selectedRows.value = rows
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  handleSearch()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  handleSearch()
}

// 生命周期
onMounted(() => {
  total.value = inboundTypeStore.inboundTypes.length
})
</script>

<style scoped lang="scss">
.inbound-type-container {
  padding: $spacing-lg;
  
  .header-card {
    margin-bottom: $spacing-lg;
    
    .header-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .left-actions,
      .right-actions {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
      }
    }
  }
  
  .table-card {
    .pagination {
      margin-top: $spacing-lg;
      display: flex;
      justify-content: flex-end;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .inbound-type-container {
    padding: $spacing-md;
    
    .header-actions {
      flex-direction: column;
      gap: $spacing-md;
      
      .left-actions,
      .right-actions {
        width: 100%;
        justify-content: flex-start;
        flex-wrap: wrap;
      }
    }
  }
}
</style>