<template>
  <div class="system-settings">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">系统设置</h1>
        <p class="page-description">配置系统参数、字典管理和系统维护</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleSaveAll" :icon="Check">
          保存所有设置
        </el-button>
        <el-button @click="handleReset" :icon="Refresh">
          重置
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 左侧菜单 -->
      <el-col :span="5">
        <el-card class="menu-card" shadow="never">
          <el-menu
            :default-active="activeMenu"
            @select="handleMenuSelect"
          >
            <el-menu-item index="basic">
              <el-icon><Setting /></el-icon>
              <span>基础设置</span>
            </el-menu-item>
            <el-menu-item index="business">
              <el-icon><Briefcase /></el-icon>
              <span>业务参数</span>
            </el-menu-item>
            <el-menu-item index="notification">
              <el-icon><Bell /></el-icon>
              <span>通知设置</span>
            </el-menu-item>
            <el-menu-item index="dictionary">
              <el-icon><Notebook /></el-icon>
              <span>字典管理</span>
            </el-menu-item>
            <el-menu-item index="backup">
              <el-icon><FolderOpened /></el-icon>
              <span>备份恢复</span>
            </el-menu-item>
            <el-menu-item index="maintenance">
              <el-icon><Tools /></el-icon>
              <span>系统维护</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>

      <!-- 右侧内容 -->
      <el-col :span="19">
        <!-- 基础设置 -->
        <el-card v-if="activeMenu === 'basic'" class="content-card" shadow="never">
          <template #header>
            <span>基础设置</span>
          </template>
          <el-form :model="basicSettings" label-width="140px">
            <el-form-item label="系统名称">
              <el-input v-model="basicSettings.systemName" placeholder="请输入系统名称" />
            </el-form-item>
            <el-form-item label="系统LOGO">
              <el-upload
                class="logo-uploader"
                action="#"
                :show-file-list="false"
                :auto-upload="false"
              >
                <img v-if="basicSettings.logo" :src="basicSettings.logo" class="logo" />
                <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="系统版本">
              <el-input v-model="basicSettings.version" disabled />
            </el-form-item>
            <el-form-item label="版权信息">
              <el-input v-model="basicSettings.copyright" placeholder="请输入版权信息" />
            </el-form-item>
            <el-form-item label="技术支持">
              <el-input v-model="basicSettings.support" placeholder="请输入技术支持信息" />
            </el-form-item>
            <el-form-item label="系统主题">
              <el-radio-group v-model="basicSettings.theme">
                <el-radio label="light">浅色主题</el-radio>
                <el-radio label="dark">深色主题</el-radio>
                <el-radio label="auto">跟随系统</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="语言设置">
              <el-select v-model="basicSettings.language">
                <el-option label="简体中文" value="zh-CN" />
                <el-option label="繁体中文" value="zh-TW" />
                <el-option label="English" value="en-US" />
              </el-select>
            </el-form-item>
            <el-form-item label="时区设置">
              <el-select v-model="basicSettings.timezone">
                <el-option label="UTC+8 北京时间" value="Asia/Shanghai" />
                <el-option label="UTC+0 格林威治时间" value="UTC" />
                <el-option label="UTC-5 纽约时间" value="America/New_York" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 业务参数 -->
        <el-card v-if="activeMenu === 'business'" class="content-card" shadow="never">
          <template #header>
            <span>业务参数</span>
          </template>
          <el-form :model="businessSettings" label-width="140px">
            <el-divider content-position="left">编码规则</el-divider>
            <el-form-item label="入库单前缀">
              <el-input v-model="businessSettings.inboundPrefix" placeholder="例如：IN" />
            </el-form-item>
            <el-form-item label="出库单前缀">
              <el-input v-model="businessSettings.outboundPrefix" placeholder="例如：OUT" />
            </el-form-item>
            <el-form-item label="调拨单前缀">
              <el-input v-model="businessSettings.transferPrefix" placeholder="例如：TR" />
            </el-form-item>
            <el-form-item label="盘点单前缀">
              <el-input v-model="businessSettings.stocktakingPrefix" placeholder="例如：ST" />
            </el-form-item>
            <el-form-item label="编码长度">
              <el-input-number v-model="businessSettings.codeLength" :min="4" :max="10" />
            </el-form-item>
            
            <el-divider content-position="left">库存预警</el-divider>
            <el-form-item label="最低库存预警">
              <el-switch v-model="businessSettings.minStockAlert" />
            </el-form-item>
            <el-form-item label="最高库存预警">
              <el-switch v-model="businessSettings.maxStockAlert" />
            </el-form-item>
            <el-form-item label="效期预警天数">
              <el-input-number v-model="businessSettings.expiryAlertDays" :min="1" :max="365" />
            </el-form-item>
            
            <el-divider content-position="left">审批流程</el-divider>
            <el-form-item label="入库需要审批">
              <el-switch v-model="businessSettings.inboundApproval" />
            </el-form-item>
            <el-form-item label="出库需要审批">
              <el-switch v-model="businessSettings.outboundApproval" />
            </el-form-item>
            <el-form-item label="调拨需要审批">
              <el-switch v-model="businessSettings.transferApproval" />
            </el-form-item>
            <el-form-item label="自动审批金额">
              <el-input-number
                v-model="businessSettings.autoApprovalAmount"
                :min="0"
                :precision="2"
                :step="1000"
              />
              <span style="margin-left: 10px">元以下自动审批</span>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 通知设置 -->
        <el-card v-if="activeMenu === 'notification'" class="content-card" shadow="never">
          <template #header>
            <span>通知设置</span>
          </template>
          <el-form :model="notificationSettings" label-width="140px">
            <el-divider content-position="left">邮件通知</el-divider>
            <el-form-item label="启用邮件通知">
              <el-switch v-model="notificationSettings.emailEnabled" />
            </el-form-item>
            <el-form-item label="SMTP服务器">
              <el-input v-model="notificationSettings.smtpServer" placeholder="smtp.example.com" />
            </el-form-item>
            <el-form-item label="SMTP端口">
              <el-input-number v-model="notificationSettings.smtpPort" :min="1" :max="65535" />
            </el-form-item>
            <el-form-item label="发件人邮箱">
              <el-input v-model="notificationSettings.senderEmail" placeholder="noreply@example.com" />
            </el-form-item>
            <el-form-item label="邮箱密码">
              <el-input v-model="notificationSettings.emailPassword" type="password" show-password />
            </el-form-item>
            
            <el-divider content-position="left">短信通知</el-divider>
            <el-form-item label="启用短信通知">
              <el-switch v-model="notificationSettings.smsEnabled" />
            </el-form-item>
            <el-form-item label="短信服务商">
              <el-select v-model="notificationSettings.smsProvider">
                <el-option label="阿里云" value="aliyun" />
                <el-option label="腾讯云" value="tencent" />
                <el-option label="华为云" value="huawei" />
              </el-select>
            </el-form-item>
            <el-form-item label="AccessKey">
              <el-input v-model="notificationSettings.smsAccessKey" placeholder="请输入AccessKey" />
            </el-form-item>
            <el-form-item label="SecretKey">
              <el-input v-model="notificationSettings.smsSecretKey" type="password" show-password />
            </el-form-item>
            
            <el-divider content-position="left">通知场景</el-divider>
            <el-form-item label="库存预警通知">
              <el-checkbox-group v-model="notificationSettings.scenes">
                <el-checkbox label="email_stock">邮件</el-checkbox>
                <el-checkbox label="sms_stock">短信</el-checkbox>
                <el-checkbox label="system_stock">系统</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="审批通知">
              <el-checkbox-group v-model="notificationSettings.scenes">
                <el-checkbox label="email_approval">邮件</el-checkbox>
                <el-checkbox label="sms_approval">短信</el-checkbox>
                <el-checkbox label="system_approval">系统</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 字典管理 -->
        <el-card v-if="activeMenu === 'dictionary'" class="content-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>字典管理</span>
              <el-button type="primary" size="small" @click="handleAddDict">新增字典</el-button>
            </div>
          </template>
          <el-table :data="dictList" stripe>
            <el-table-column prop="dictType" label="字典类型" width="150" />
            <el-table-column prop="dictName" label="字典名称" width="150" />
            <el-table-column prop="dictCode" label="字典编码" width="120" />
            <el-table-column prop="dictValue" label="字典值" min-width="150" />
            <el-table-column prop="sort" label="排序" width="80" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-switch v-model="row.status" active-value="1" inactive-value="0" />
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="text" @click="handleEditDict(row)">编辑</el-button>
                <el-button type="text" @click="handleDeleteDict(row)" style="color: #f56c6c">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- 备份恢复 -->
        <el-card v-if="activeMenu === 'backup'" class="content-card" shadow="never">
          <template #header>
            <span>备份恢复</span>
          </template>
          <el-form :model="backupSettings" label-width="140px">
            <el-divider content-position="left">自动备份</el-divider>
            <el-form-item label="启用自动备份">
              <el-switch v-model="backupSettings.autoBackup" />
            </el-form-item>
            <el-form-item label="备份频率">
              <el-select v-model="backupSettings.frequency">
                <el-option label="每天" value="daily" />
                <el-option label="每周" value="weekly" />
                <el-option label="每月" value="monthly" />
              </el-select>
            </el-form-item>
            <el-form-item label="备份时间">
              <el-time-picker v-model="backupSettings.backupTime" placeholder="选择时间" />
            </el-form-item>
            <el-form-item label="保留天数">
              <el-input-number v-model="backupSettings.retentionDays" :min="7" :max="365" />
            </el-form-item>
            <el-form-item label="备份路径">
              <el-input v-model="backupSettings.backupPath" placeholder="/backup/warehouse/" />
            </el-form-item>
            
            <el-divider content-position="left">备份历史</el-divider>
            <el-table :data="backupHistory" stripe>
              <el-table-column prop="fileName" label="备份文件" min-width="200" />
              <el-table-column prop="size" label="文件大小" width="120" />
              <el-table-column prop="createTime" label="备份时间" width="160" />
              <el-table-column prop="type" label="备份类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'auto' ? '' : 'success'" size="small">
                    {{ row.type === 'auto' ? '自动' : '手动' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <template #default="{ row }">
                  <el-button type="text" @click="handleDownload(row)">下载</el-button>
                  <el-button type="text" @click="handleRestore(row)">恢复</el-button>
                  <el-button type="text" @click="handleDeleteBackup(row)" style="color: #f56c6c">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <el-divider content-position="left">手动操作</el-divider>
            <el-form-item>
              <el-button type="primary" @click="handleManualBackup">立即备份</el-button>
              <el-button type="warning" @click="handleImportBackup">导入备份</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 系统维护 -->
        <el-card v-if="activeMenu === 'maintenance'" class="content-card" shadow="never">
          <template #header>
            <span>系统维护</span>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card shadow="hover" class="maintenance-item">
                <div class="item-header">
                  <el-icon :size="24" color="#409eff"><CircleCheck /></el-icon>
                  <span class="item-title">系统状态</span>
                </div>
                <div class="item-content">
                  <el-descriptions :column="1" size="small">
                    <el-descriptions-item label="运行状态">
                      <el-tag type="success">正常</el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="运行时长">156天 8小时 25分钟</el-descriptions-item>
                    <el-descriptions-item label="系统版本">v2.1.0</el-descriptions-item>
                    <el-descriptions-item label="最后更新">2025-01-15 10:30:00</el-descriptions-item>
                  </el-descriptions>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover" class="maintenance-item">
                <div class="item-header">
                  <el-icon :size="24" color="#67c23a"><Cpu /></el-icon>
                  <span class="item-title">系统资源</span>
                </div>
                <div class="item-content">
                  <div class="resource-item">
                    <span>CPU使用率</span>
                    <el-progress :percentage="35" />
                  </div>
                  <div class="resource-item">
                    <span>内存使用率</span>
                    <el-progress :percentage="62" status="warning" />
                  </div>
                  <div class="resource-item">
                    <span>磁盘使用率</span>
                    <el-progress :percentage="45" />
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover" class="maintenance-item">
                <div class="item-header">
                  <el-icon :size="24" color="#e6a23c"><Files /></el-icon>
                  <span class="item-title">数据统计</span>
                </div>
                <div class="item-content">
                  <el-descriptions :column="1" size="small">
                    <el-descriptions-item label="数据库大小">2.3 GB</el-descriptions-item>
                    <el-descriptions-item label="文件存储">15.6 GB</el-descriptions-item>
                    <el-descriptions-item label="日志文件">568 MB</el-descriptions-item>
                    <el-descriptions-item label="缓存大小">128 MB</el-descriptions-item>
                  </el-descriptions>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover" class="maintenance-item">
                <div class="item-header">
                  <el-icon :size="24" color="#f56c6c"><Tools /></el-icon>
                  <span class="item-title">维护操作</span>
                </div>
                <div class="item-content">
                  <el-space direction="vertical" style="width: 100%">
                    <el-button @click="handleClearCache" style="width: 100%">清理缓存</el-button>
                    <el-button @click="handleOptimizeDB" style="width: 100%">优化数据库</el-button>
                    <el-button @click="handleClearLogs" style="width: 100%">清理日志</el-button>
                    <el-button type="danger" @click="handleRestart" style="width: 100%">重启系统</el-button>
                  </el-space>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import {
  Check,
  Refresh,
  Setting,
  Plus,
  CircleCheck,
  Cpu,
  Files,
  Tools,
  Bell,
  Briefcase,
  Notebook,
  FolderOpened
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 当前激活的菜单
const activeMenu = ref('basic')

// 基础设置
const basicSettings = reactive({
  systemName: '智能仓储管理系统',
  logo: '',
  version: 'v2.1.0',
  copyright: '© 2024-2025 Warehouse Management System',
  support: '技术支持：XXX科技有限公司',
  theme: 'light',
  language: 'zh-CN',
  timezone: 'Asia/Shanghai'
})

// 业务参数
const businessSettings = reactive({
  inboundPrefix: 'IN',
  outboundPrefix: 'OUT',
  transferPrefix: 'TR',
  stocktakingPrefix: 'ST',
  codeLength: 6,
  minStockAlert: true,
  maxStockAlert: true,
  expiryAlertDays: 30,
  inboundApproval: true,
  outboundApproval: true,
  transferApproval: false,
  autoApprovalAmount: 10000
})

// 通知设置
const notificationSettings = reactive({
  emailEnabled: true,
  smtpServer: 'smtp.example.com',
  smtpPort: 465,
  senderEmail: 'noreply@warehouse.com',
  emailPassword: '',
  smsEnabled: false,
  smsProvider: 'aliyun',
  smsAccessKey: '',
  smsSecretKey: '',
  scenes: ['email_stock', 'system_approval']
})

// 备份设置
const backupSettings = reactive({
  autoBackup: true,
  frequency: 'daily',
  backupTime: new Date(2025, 0, 1, 3, 0, 0),
  retentionDays: 30,
  backupPath: '/backup/warehouse/'
})

// 字典列表
const dictList = ref([
  {
    dictType: 'unit',
    dictName: '计量单位',
    dictCode: 'kg',
    dictValue: '千克',
    sort: 1,
    status: '1',
    remark: '重量单位'
  },
  {
    dictType: 'unit',
    dictName: '计量单位',
    dictCode: 'pcs',
    dictValue: '个',
    sort: 2,
    status: '1',
    remark: '数量单位'
  },
  {
    dictType: 'warehouse_type',
    dictName: '仓库类型',
    dictCode: 'normal',
    dictValue: '普通仓库',
    sort: 1,
    status: '1',
    remark: ''
  },
  {
    dictType: 'warehouse_type',
    dictName: '仓库类型',
    dictCode: 'cold',
    dictValue: '冷链仓库',
    sort: 2,
    status: '1',
    remark: '需要温控'
  }
])

// 备份历史
const backupHistory = ref([
  {
    fileName: 'warehouse_backup_20250119_030000.sql',
    size: '256 MB',
    createTime: '2025-01-19 03:00:00',
    type: 'auto'
  },
  {
    fileName: 'warehouse_backup_20250118_150000.sql',
    size: '248 MB',
    createTime: '2025-01-18 15:00:00',
    type: 'manual'
  },
  {
    fileName: 'warehouse_backup_20250118_030000.sql',
    size: '245 MB',
    createTime: '2025-01-18 03:00:00',
    type: 'auto'
  }
])

// 事件处理
const handleMenuSelect = (index: string) => {
  activeMenu.value = index
}

const handleSaveAll = () => {
  ElMessage.success('所有设置已保存')
}

const handleReset = () => {
  ElMessage.info('设置已重置为默认值')
}

const handleAddDict = () => {
  ElMessage.info('新增字典功能开发中')
}

const handleEditDict = (row: any) => {
  ElMessage.info(`编辑字典：${row.dictName}`)
}

const handleDeleteDict = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除字典 ${row.dictName} 吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleManualBackup = () => {
  ElMessage.success('正在执行备份...')
}

const handleImportBackup = () => {
  ElMessage.info('选择要导入的备份文件')
}

const handleDownload = (row: any) => {
  ElMessage.success(`下载备份文件：${row.fileName}`)
}

const handleRestore = (row: any) => {
  ElMessageBox.confirm(
    `确定要恢复到备份 ${row.fileName} 吗？此操作将覆盖当前数据。`,
    '恢复确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('数据恢复成功')
  })
}

const handleDeleteBackup = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除备份 ${row.fileName} 吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleClearCache = () => {
  ElMessage.success('缓存清理完成')
}

const handleOptimizeDB = () => {
  ElMessage.success('数据库优化完成')
}

const handleClearLogs = () => {
  ElMessage.success('日志清理完成')
}

const handleRestart = () => {
  ElMessageBox.confirm(
    '确定要重启系统吗？重启期间系统将无法访问。',
    '重启确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.warning('系统正在重启...')
  })
}
</script>

<style scoped lang="scss">
.system-settings {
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
      display: flex;
      gap: 12px;
    }
  }
  
  .menu-card {
    height: calc(100vh - 160px);
    
    :deep(.el-card__body) {
      padding: 0;
    }
    
    :deep(.el-menu) {
      border: none;
    }
  }
  
  .content-card {
    min-height: calc(100vh - 160px);
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .logo-uploader {
      .logo {
        width: 120px;
        height: 120px;
        display: block;
        object-fit: contain;
      }
      
      .logo-uploader-icon {
        font-size: 28px;
        color: #8c939d;
        width: 120px;
        height: 120px;
        line-height: 120px;
        text-align: center;
        border: 1px dashed #d9d9d9;
      }
    }
    
    .maintenance-item {
      margin-bottom: 20px;
      
      .item-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        
        .item-title {
          font-size: 16px;
          font-weight: 500;
        }
      }
      
      .resource-item {
        margin-bottom: 12px;
        
        span {
          display: block;
          margin-bottom: 4px;
          font-size: 14px;
          color: #6b7280;
        }
      }
    }
  }
}
</style>