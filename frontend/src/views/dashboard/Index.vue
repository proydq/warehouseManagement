<template>
  <div class="dashboard">
    <!-- 欢迎信息 -->
    <div class="welcome-card">
      <div class="welcome-content">
        <div class="welcome-info">
          <h2>欢迎回来，{{ userInfo?.nickname || '用户' }}！</h2>
          <p>今天是 {{ currentDate }}，祝您工作愉快</p>
        </div>
        <div class="welcome-avatar">
          <el-avatar :size="64" :src="userInfo?.avatar" />
        </div>
      </div>
    </div>
    
    <!-- 数据概览 -->
    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #e8f4fd;">
              <el-icon color="#409eff" :size="24"><Box /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-value">{{ inventoryData.totalItems }}</div>
              <div class="card-label">库存物料总数</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>12.5%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #e8f8f0;">
              <el-icon color="#67c23a" :size="24"><Upload /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-value">{{ todayData.inbound }}</div>
              <div class="card-label">今日入库单数</div>
              <div class="card-trend positive">
                <el-icon><ArrowUp /></el-icon>
                <span>8.2%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #fef0e8;">
              <el-icon color="#e6a23c" :size="24"><Download /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-value">{{ todayData.outbound }}</div>
              <div class="card-label">今日出库单数</div>
              <div class="card-trend negative">
                <el-icon><ArrowDown /></el-icon>
                <span>3.1%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon" style="background-color: #fde8e8;">
              <el-icon color="#f56c6c" :size="24"><Warning /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-value">{{ alertData.total }}</div>
              <div class="card-label">库存预警</div>
              <div class="card-trend">
                <span>需关注</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>出入库趋势</span>
              <el-radio-group v-model="trendPeriod" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">本年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>库存分布</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 待办事项和最新动态 -->
    <el-row :gutter="20" class="bottom-section">
      <el-col :span="12">
        <el-card class="todo-card">
          <template #header>
            <div class="card-header">
              <span>待办事项</span>
              <el-badge :value="todoList.length" :max="99" />
            </div>
          </template>
          <div class="todo-list">
            <div
              v-for="item in todoList"
              :key="item.id"
              class="todo-item"
              @click="handleTodoClick(item)"
            >
              <div class="todo-icon">
                <el-icon :color="item.priority === 'high' ? '#f56c6c' : item.priority === 'medium' ? '#e6a23c' : '#909399'">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <div class="todo-content">
                <div class="todo-title">{{ item.title }}</div>
                <div class="todo-time">{{ item.time }}</div>
              </div>
              <div class="todo-action">
                <el-button type="text" size="small">处理</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="activity-card">
          <template #header>
            <span>最新动态</span>
          </template>
          <el-timeline class="activity-timeline">
            <el-timeline-item
              v-for="activity in activityList"
              :key="activity.id"
              :timestamp="activity.time"
              :color="activity.color"
            >
              <div class="activity-content">
                <div class="activity-title">{{ activity.title }}</div>
                <div class="activity-desc">{{ activity.description }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import {
  Box,
  Upload,
  Download,
  Warning,
  ArrowUp,
  ArrowDown,
  DocumentChecked,
  Select,
  Clock
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)
const currentDate = computed(() => dayjs().format('YYYY年MM月DD日 dddd'))

// 图表引用
const trendChartRef = ref<HTMLDivElement>()
const pieChartRef = ref<HTMLDivElement>()
const trendPeriod = ref('week')

// 数据
const inventoryData = reactive({
  totalItems: 15842
})

const todayData = reactive({
  inbound: 45,
  outbound: 38
})

const alertData = reactive({
  total: 23
})

const todoList = ref([
  {
    id: 1,
    title: '入库单 WRK202412001 待审核',
    time: '2小时前',
    priority: 'high',
    icon: 'DocumentChecked',
    type: 'audit'
  },
  {
    id: 2,
    title: '物料 MT001 库存不足预警',
    time: '4小时前',
    priority: 'medium',
    icon: 'Warning',
    type: 'alert'
  },
  {
    id: 3,
    title: '盘点任务 PD202412001 待执行',
    time: '6小时前',
    priority: 'medium',
    icon: 'Select',
    type: 'count'
  },
  {
    id: 4,
    title: '调拨单 DB202412001 已超时',
    time: '1天前',
    priority: 'high',
    icon: 'Clock',
    type: 'transfer'
  }
])

const activityList = ref([
  {
    id: 1,
    title: '系统登录',
    description: '用户 admin 登录系统',
    time: '2024-12-18 09:30',
    color: '#409eff'
  },
  {
    id: 2,
    title: '入库完成',
    description: '入库单 WRK202412005 已完成入库',
    time: '2024-12-18 09:15',
    color: '#67c23a'
  },
  {
    id: 3,
    title: '出库审核',
    description: '出库单 CRK202412008 审核通过',
    time: '2024-12-18 08:45',
    color: '#e6a23c'
  },
  {
    id: 4,
    title: '库存预警',
    description: '物料 MT001 触发最低库存预警',
    time: '2024-12-18 08:30',
    color: '#f56c6c'
  }
])

// 处理待办事项点击
const handleTodoClick = (item: any) => {
  switch (item.type) {
    case 'audit':
      router.push('/inbound/audit')
      break
    case 'alert':
      router.push('/inventory/query')
      break
    case 'count':
      router.push('/inventory/count')
      break
    case 'transfer':
      router.push('/transfer/list')
      break
  }
}

// 初始化趋势图表
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  const chart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['入库', '出库']
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '入库',
        type: 'line',
        data: [45, 52, 38, 64, 55, 42, 48],
        smooth: true,
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '出库',
        type: 'line',
        data: [38, 42, 45, 48, 50, 38, 44],
        smooth: true,
        itemStyle: {
          color: '#67c23a'
        }
      }
    ]
  }
  chart.setOption(option)
}

// 初始化饼图
const initPieChart = () => {
  if (!pieChartRef.value) return
  
  const chart = echarts.init(pieChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库存分布',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 4521, name: '原料库' },
          { value: 3842, name: '成品库' },
          { value: 2156, name: '半成品库' },
          { value: 1876, name: '备件库' },
          { value: 3447, name: '其他库区' }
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

onMounted(() => {
  setTimeout(() => {
    initTrendChart()
    initPieChart()
  }, 100)
})
</script>

<style scoped lang="scss">
.dashboard {
  padding: $spacing-lg;
  
  .welcome-card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 8px;
    padding: $spacing-xl;
    margin-bottom: $spacing-lg;
    
    .welcome-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .welcome-info {
        h2 {
          font-size: 24px;
          font-weight: 500;
          margin-bottom: $spacing-sm;
        }
        
        p {
          font-size: $font-size-base;
          opacity: 0.9;
        }
      }
    }
  }
  
  .overview-cards {
    margin-bottom: $spacing-lg;
    
    .overview-card {
      .card-content {
        display: flex;
        align-items: center;
        
        .card-icon {
          width: 48px;
          height: 48px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: $spacing-md;
        }
        
        .card-info {
          flex: 1;
          
          .card-value {
            font-size: 24px;
            font-weight: 600;
            color: $text-primary;
            margin-bottom: 4px;
          }
          
          .card-label {
            font-size: $font-size-sm;
            color: $text-secondary;
            margin-bottom: 4px;
          }
          
          .card-trend {
            display: flex;
            align-items: center;
            font-size: $font-size-xs;
            
            &.positive {
              color: #67c23a;
            }
            
            &.negative {
              color: #f56c6c;
            }
            
            .el-icon {
              margin-right: 2px;
            }
          }
        }
      }
    }
  }
  
  .chart-section {
    margin-bottom: $spacing-lg;
    
    .chart-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 500;
      }
      
      .chart-container {
        height: 300px;
        width: 100%;
      }
    }
  }
  
  .bottom-section {
    .todo-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 500;
      }
      
      .todo-list {
        max-height: 350px;
        overflow-y: auto;
        
        .todo-item {
          display: flex;
          align-items: center;
          padding: $spacing-sm 0;
          border-bottom: 1px solid $border-extra-light;
          cursor: pointer;
          transition: background-color $transition-duration;
          
          &:hover {
            background-color: $bg-color;
          }
          
          &:last-child {
            border-bottom: none;
          }
          
          .todo-icon {
            margin-right: $spacing-sm;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: $bg-color;
            border-radius: 50%;
          }
          
          .todo-content {
            flex: 1;
            
            .todo-title {
              font-size: $font-size-base;
              color: $text-primary;
              margin-bottom: 2px;
            }
            
            .todo-time {
              font-size: $font-size-xs;
              color: $text-secondary;
            }
          }
          
          .todo-action {
            margin-left: $spacing-sm;
          }
        }
      }
    }
    
    .activity-card {
      .activity-timeline {
        max-height: 350px;
        overflow-y: auto;
        
        .activity-content {
          .activity-title {
            font-size: $font-size-base;
            color: $text-primary;
            margin-bottom: 4px;
          }
          
          .activity-desc {
            font-size: $font-size-sm;
            color: $text-secondary;
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .dashboard {
    padding: $spacing-md;
    
    .welcome-card .welcome-content {
      flex-direction: column;
      text-align: center;
      gap: $spacing-md;
    }
    
    .overview-cards .el-col {
      margin-bottom: $spacing-md;
    }
    
    .chart-section .el-col {
      margin-bottom: $spacing-md;
    }
    
    .bottom-section .el-col {
      margin-bottom: $spacing-md;
    }
  }
}
</style>