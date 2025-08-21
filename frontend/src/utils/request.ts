import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store'

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
request.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const userStore = useUserStore()
    
    // 添加token到请求头
    if (userStore.token && config.headers) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    
    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response
    
    // 如果是文件下载，直接返回
    if (response.config.responseType === 'blob') {
      return response
    }
    
    // 统一处理响应数据
    if (data.code === 200) {
      return data
    } else {
      ElMessage.error(data.message || '请求失败')
      return Promise.reject(new Error(data.message || '请求失败'))
    }
  },
  async (error) => {
    console.error('响应错误:', error)
    
    if (error.response) {
      const { status, data } = error.response
      const userStore = useUserStore()
      
      switch (status) {
        case 401:
          // Token过期，尝试刷新
          if (data.code === 'TOKEN_EXPIRED' && userStore.refreshToken) {
            try {
              const { refreshToken } = await import('@/api/auth')
              const result = await refreshToken(userStore.refreshToken)
              userStore.setToken(result.token)
              
              // 重新发起原请求
              if (error.config) {
                error.config.headers.Authorization = `Bearer ${result.token}`
                return request(error.config)
              }
            } catch (refreshError) {
              console.error('Token刷新失败:', refreshError)
            }
          }
          
          ElMessage.error('登录已过期，请重新登录')
          await userStore.logout()
          window.location.href = '/login'
          break
        case 403:
          ElMessage.error('权限不足，拒绝访问')
          break
        case 404:
          ElMessage.error('请求地址不存在')
          break
        case 408:
          ElMessage.error('请求超时')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        case 501:
          ElMessage.error('服务未实现')
          break
        case 502:
          ElMessage.error('网关错误')
          break
        case 503:
          ElMessage.error('服务不可用')
          break
        case 504:
          ElMessage.error('网关超时')
          break
        case 505:
          ElMessage.error('HTTP版本不受支持')
          break
        default:
          ElMessage.error(data?.message || `连接错误${status}`)
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请重试')
    } else if (error.message === 'Network Error') {
      ElMessage.error('网络连接异常，请检查网络')
    } else {
      ElMessage.error('未知错误，请联系管理员')
    }
    
    return Promise.reject(error)
  }
)

export default request

// 通用API响应接口
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 分页响应接口
export interface PageResponse<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

// 分页请求参数
export interface PageParams {
  current?: number
  size?: number
  [key: string]: any
}