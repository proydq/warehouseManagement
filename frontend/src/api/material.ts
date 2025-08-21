import request from '@/utils/request'

// 物料管理相关接口

export interface Material {
  id?: number
  materialCode: string
  materialName: string
  materialType?: string
  specification?: string
  unit?: string
  brand?: string
  minStock?: number
  maxStock?: number
  currentStock?: number
  purchasePrice?: number
  salePrice?: number
  status?: string
  barcode?: string
  remark?: string
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
}

export interface MaterialQuery {
  current?: number
  size?: number
  materialName?: string
  materialType?: string
  status?: string
}

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

// 查询所有启用的物料
export function getActiveMaterials() {
  return request<Material[]>({
    url: '/api/material/listActive',
    method: 'get'
  })
}

// 分页查询物料
export function getMaterialPage(params: MaterialQuery) {
  return request<PageResult<Material>>({
    url: '/api/material/page',
    method: 'get',
    params
  })
}

// 根据ID查询物料
export function getMaterialById(id: number) {
  return request<Material>({
    url: `/api/material/get/${id}`,
    method: 'get'
  })
}

// 根据物料编码查询物料
export function getMaterialByCode(materialCode: string) {
  return request<Material>({
    url: `/api/material/getByCode/${materialCode}`,
    method: 'get'
  })
}

// 新增物料
export function addMaterial(data: Material) {
  return request<boolean>({
    url: '/api/material/add',
    method: 'post',
    data
  })
}

// 更新物料
export function updateMaterial(data: Material) {
  return request<boolean>({
    url: '/api/material/update',
    method: 'put',
    data
  })
}

// 删除物料
export function deleteMaterial(id: number) {
  return request<boolean>({
    url: `/api/material/delete/${id}`,
    method: 'delete'
  })
}

// 查询库存不足的物料
export function getLowStockMaterials() {
  return request<Material[]>({
    url: '/api/material/lowStock',
    method: 'get'
  })
}

// 更新物料库存
export function updateMaterialStock(materialCode: string, quantity: number) {
  return request<boolean>({
    url: '/api/material/updateStock',
    method: 'post',
    data: {
      materialCode,
      quantity
    }
  })
}

// 设置物料库存
export function setMaterialStock(materialCode: string, stock: number) {
  return request<boolean>({
    url: '/api/material/setStock',
    method: 'post',
    data: {
      materialCode,
      stock
    }
  })
}

// 更新物料状态
export function updateMaterialStatus(id: number, status: string) {
  return request<boolean>({
    url: `/api/material/updateStatus/${id}`,
    method: 'post',
    data: {
      status
    }
  })
}