import request from '@/utils/request'
import { 
  mockLoginByPassword, 
  mockLoginBySms, 
  mockSendSmsCode, 
  mockGetUserInfo, 
  mockRefreshToken, 
  mockLogout 
} from './mock'

// 是否使用Mock数据（开发环境）
// 修改为false以调用真实后端API
const USE_MOCK = false

// 登录请求参数接口
export interface LoginParams {
  username: string
  password: string
  remember?: boolean
}

// 短信登录参数接口
export interface SmsLoginParams {
  phone: string
  code: string
}

// 登录响应数据接口
export interface LoginResult {
  token: string
  refreshToken: string
  expires: number
  user: {
    id: number
    username: string
    nickname: string
    email: string
    phone: string
    avatar: string
    roles: string[]
    permissions: string[]
    lastLoginTime: string
    status: 'active' | 'inactive'
  }
}

// 用户信息接口
export interface UserInfo {
  id: number
  username: string
  nickname: string
  email: string
  phone: string
  avatar: string
  roles: string[]
  permissions: string[]
  lastLoginTime: string
  status: 'active' | 'inactive'
}

// 发送短信验证码参数
export interface SendSmsParams {
  phone: string
  type: 'login' | 'register' | 'reset'
}

/**
 * 用户密码登录
 */
export const loginByPassword = (data: LoginParams): Promise<LoginResult> => {
  if (USE_MOCK) {
    return mockLoginByPassword(data)
  }
  
  return request({
    url: '/api/auth/login',
    method: 'POST',
    data
  })
}

/**
 * 用户短信登录
 */
export const loginBySms = (data: SmsLoginParams): Promise<LoginResult> => {
  if (USE_MOCK) {
    return mockLoginBySms(data)
  }
  
  return request({
    url: '/auth/sms-login',
    method: 'POST',
    data
  })
}

/**
 * 发送短信验证码
 */
export const sendSmsCode = (data: SendSmsParams): Promise<void> => {
  if (USE_MOCK) {
    return mockSendSmsCode(data)
  }
  
  return request({
    url: '/auth/send-sms',
    method: 'POST',
    data
  })
}

/**
 * 获取用户信息
 */
export const getUserInfo = (): Promise<UserInfo> => {
  if (USE_MOCK) {
    const token = localStorage.getItem('token') || ''
    return mockGetUserInfo(token)
  }
  
  return request({
    url: '/api/auth/userinfo',
    method: 'GET'
  })
}

/**
 * 刷新token
 */
export const refreshToken = (refreshToken: string): Promise<{ token: string; expires: number }> => {
  if (USE_MOCK) {
    return mockRefreshToken(refreshToken)
  }
  
  return request({
    url: '/api/auth/refresh',
    method: 'POST',
    data: { refreshToken }
  })
}

/**
 * 用户登出
 */
export const logout = (): Promise<void> => {
  if (USE_MOCK) {
    return mockLogout()
  }
  
  return request({
    url: '/api/auth/logout',
    method: 'POST'
  })
}

/**
 * 修改密码
 */
export const changePassword = (data: {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}): Promise<void> => {
  return request({
    url: '/auth/change-password',
    method: 'POST',
    data
  })
}

/**
 * 忘记密码 - 发送重置邮件
 */
export const sendResetEmail = (email: string): Promise<void> => {
  return request({
    url: '/auth/forgot-password',
    method: 'POST',
    data: { email }
  })
}

/**
 * 重置密码
 */
export const resetPassword = (data: {
  token: string
  password: string
  confirmPassword: string
}): Promise<void> => {
  return request({
    url: '/auth/reset-password',
    method: 'POST',
    data
  })
}