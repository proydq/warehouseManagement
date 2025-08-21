import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface InboundType {
  id: string
  code: string
  name: string
  description: string
  prefix: string
  autoApprove: boolean
  requireQuality: boolean
  notifications: string[]
  status: 'active' | 'inactive'
  createTime: string
  updateTime: string
  remark: string
}

export const useInboundTypeStore = defineStore('inboundType', () => {
  // 入库类型列表
  const inboundTypes = ref<InboundType[]>([
    {
      id: '1',
      code: 'PO_RECEIVE',
      name: '采购入库',
      description: '从供应商采购物料的入库',
      prefix: 'PO',
      autoApprove: false,
      requireQuality: true,
      notifications: ['email', 'system'],
      status: 'active',
      createTime: '2024-01-15 10:30:00',
      updateTime: '2024-01-15 10:30:00',
      remark: '常规采购入库流程'
    },
    {
      id: '2',
      code: 'RETURN_IN',
      name: '退货入库',
      description: '客户退货返回的入库',
      prefix: 'RT',
      autoApprove: false,
      requireQuality: true,
      notifications: ['system'],
      status: 'active',
      createTime: '2024-01-15 11:00:00',
      updateTime: '2024-01-15 11:00:00',
      remark: '需要质检确认'
    },
    {
      id: '3',
      code: 'TRANSFER_IN',
      name: '调拨入库',
      description: '从其他仓库调拨入库',
      prefix: 'TR',
      autoApprove: true,
      requireQuality: false,
      notifications: ['system'],
      status: 'active',
      createTime: '2024-01-15 11:30:00',
      updateTime: '2024-01-15 11:30:00',
      remark: '内部调拨，自动审核'
    },
    {
      id: '4',
      code: 'PRODUCTION_IN',
      name: '生产入库',
      description: '生产完成后的成品入库',
      prefix: 'PR',
      autoApprove: false,
      requireQuality: true,
      notifications: ['email', 'sms', 'system'],
      status: 'active',
      createTime: '2024-01-15 12:00:00',
      updateTime: '2024-01-15 12:00:00',
      remark: '生产线完工入库'
    },
    {
      id: '5',
      code: 'OTHER_IN',
      name: '其他入库',
      description: '其他类型的入库操作',
      prefix: 'OT',
      autoApprove: false,
      requireQuality: false,
      notifications: ['system'],
      status: 'active',
      createTime: '2024-01-15 12:30:00',
      updateTime: '2024-01-15 12:30:00',
      remark: '特殊情况入库'
    },
    {
      id: '6',
      code: 'SAMPLE_IN',
      name: '样品入库',
      description: '供应商样品或测试品入库',
      prefix: 'SP',
      autoApprove: true,
      requireQuality: true,
      notifications: ['email', 'system'],
      status: 'active',
      createTime: '2024-01-15 13:00:00',
      updateTime: '2024-01-15 13:00:00',
      remark: '样品测试入库流程'
    },
    {
      id: '7',
      code: 'REPAIR_IN',
      name: '维修入库',
      description: '维修完成后的物料入库',
      prefix: 'RP',
      autoApprove: false,
      requireQuality: true,
      notifications: ['system'],
      status: 'active',
      createTime: '2024-01-15 13:30:00',
      updateTime: '2024-01-15 13:30:00',
      remark: '维修品返回入库'
    },
    {
      id: '8',
      code: 'INITIAL_IN',
      name: '初始入库',
      description: '系统初始化时的库存导入',
      prefix: 'IN',
      autoApprove: true,
      requireQuality: false,
      notifications: ['system'],
      status: 'inactive',
      createTime: '2024-01-15 14:00:00',
      updateTime: '2024-01-15 14:00:00',
      remark: '仅用于系统初始化'
    },
    {
      id: '9',
      code: 'CONSIGN_IN',
      name: '寄售入库',
      description: '寄售供应商的物料入库',
      prefix: 'CS',
      autoApprove: false,
      requireQuality: false,
      notifications: ['email', 'system'],
      status: 'active',
      createTime: '2024-01-15 14:30:00',
      updateTime: '2024-01-15 14:30:00',
      remark: '寄售物料暂存入库'
    },
    {
      id: '10',
      code: 'SCRAP_RECYCLE',
      name: '废料回收入库',
      description: '可回收废料的重新入库',
      prefix: 'RC',
      autoApprove: false,
      requireQuality: true,
      notifications: ['system'],
      status: 'active',
      createTime: '2024-01-15 15:00:00',
      updateTime: '2024-01-15 15:00:00',
      remark: '废料回收再利用'
    }
  ])
  
  // 获取激活的入库类型
  const getActiveTypes = () => {
    return inboundTypes.value.filter(type => type.status === 'active')
  }
  
  // 添加入库类型
  const addType = (type: Omit<InboundType, 'id' | 'createTime' | 'updateTime'>) => {
    const newType: InboundType = {
      ...type,
      id: Date.now().toString(),
      createTime: new Date().toLocaleString(),
      updateTime: new Date().toLocaleString()
    }
    inboundTypes.value.unshift(newType)
    return newType
  }
  
  // 更新入库类型
  const updateType = (id: string, data: Partial<InboundType>) => {
    const index = inboundTypes.value.findIndex(type => type.id === id)
    if (index > -1) {
      inboundTypes.value[index] = {
        ...inboundTypes.value[index],
        ...data,
        updateTime: new Date().toLocaleString()
      }
      return inboundTypes.value[index]
    }
    return null
  }
  
  // 删除入库类型
  const deleteType = (id: string) => {
    const index = inboundTypes.value.findIndex(type => type.id === id)
    if (index > -1) {
      inboundTypes.value.splice(index, 1)
      return true
    }
    return false
  }
  
  // 根据ID获取类型
  const getTypeById = (id: string) => {
    return inboundTypes.value.find(type => type.id === id)
  }
  
  // 根据编码获取类型
  const getTypeByCode = (code: string) => {
    return inboundTypes.value.find(type => type.code === code)
  }
  
  return {
    inboundTypes,
    getActiveTypes,
    addType,
    updateType,
    deleteType,
    getTypeById,
    getTypeByCode
  }
})