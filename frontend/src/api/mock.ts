// 临时Mock数据，用于测试登录功能
// 在实际项目中，这些数据应该来自真实的后端API

import type { LoginParams, SmsLoginParams, LoginResult, UserInfo } from './auth'

// 模拟用户数据
const mockUsers = [
  {
    id: '1',
    username: 'admin',
    password: '123456',
    nickname: '系统管理员',
    email: 'admin@warehouse.com',
    phone: '13800138000',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    roles: ['admin', 'manager'],
    permissions: [
      'user:list', 'user:create', 'user:update', 'user:delete',
      'inbound:list', 'inbound:create', 'inbound:audit', 'inbound:receive',
      'outbound:list', 'outbound:create', 'outbound:audit', 'outbound:pick',
      'inventory:list', 'inventory:query', 'inventory:count', 'inventory:adjust',
      'report:view', 'system:settings'
    ],
    status: 'active' as const,
    lastLoginTime: '2024-12-18 09:30:00'
  },
  {
    id: '2',
    username: 'manager',
    password: '123456',
    nickname: '仓库经理',
    email: 'manager@warehouse.com',
    phone: '13800138001',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    roles: ['manager'],
    permissions: [
      'inbound:list', 'inbound:create', 'inbound:audit', 'inbound:receive',
      'outbound:list', 'outbound:create', 'outbound:audit',
      'inventory:list', 'inventory:query', 'inventory:count',
      'report:view'
    ],
    status: 'active' as const,
    lastLoginTime: '2024-12-18 08:15:00'
  },
  {
    id: '3',
    username: 'operator',
    password: '123456',
    nickname: '操作员',
    email: 'operator@warehouse.com',
    phone: '13800138002',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    roles: ['operator'],
    permissions: [
      'inbound:list', 'inbound:receive',
      'outbound:list', 'outbound:pick',
      'inventory:list', 'inventory:query'
    ],
    status: 'active' as const,
    lastLoginTime: '2024-12-18 07:45:00'
  }
]

// 生成token
const generateToken = (userId: string): string => {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2)
  return `${userId}_${timestamp}_${random}`
}

// 生成refresh token
const generateRefreshToken = (userId: string): string => {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2)
  return `refresh_${userId}_${timestamp}_${random}`
}

// 模拟网络延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Mock 密码登录
 */
export const mockLoginByPassword = async (data: LoginParams): Promise<LoginResult> => {
  await delay(800) // 模拟网络延迟
  
  const user = mockUsers.find(u => u.username === data.username && u.password === data.password)
  
  if (!user) {
    throw new Error('用户名或密码错误')
  }
  
  if (user.status !== 'active') {
    throw new Error('账号已被禁用，请联系管理员')
  }
  
  const token = generateToken(user.id)
  const refreshToken = generateRefreshToken(user.id)
  
  // 更新最后登录时间
  user.lastLoginTime = new Date().toLocaleString('zh-CN')
  
  return {
    token,
    refreshToken,
    expires: Date.now() + 2 * 60 * 60 * 1000, // 2小时后过期
    user: {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      roles: user.roles,
      permissions: user.permissions,
      lastLoginTime: user.lastLoginTime,
      status: user.status
    }
  }
}

/**
 * Mock 短信登录
 */
export const mockLoginBySms = async (data: SmsLoginParams): Promise<LoginResult> => {
  await delay(600)
  
  // 简单验证：验证码必须是 '123456'
  if (data.code !== '123456') {
    throw new Error('验证码错误')
  }
  
  // 根据手机号查找用户，如果不存在则创建新用户
  let user = mockUsers.find(u => u.phone === data.phone)
  
  if (!user) {
    // 创建新用户
    user = {
      id: String(mockUsers.length + 1),
      username: data.phone,
      password: '',
      nickname: `用户${data.phone.slice(-4)}`,
      email: '',
      phone: data.phone,
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      roles: ['user'],
      permissions: ['inventory:list', 'inventory:query'],
      status: 'active' as const,
      lastLoginTime: new Date().toLocaleString('zh-CN')
    }
    mockUsers.push(user)
  }
  
  const token = generateToken(user.id)
  const refreshToken = generateRefreshToken(user.id)
  
  user.lastLoginTime = new Date().toLocaleString('zh-CN')
  
  return {
    token,
    refreshToken,
    expires: Date.now() + 2 * 60 * 60 * 1000,
    user: {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      roles: user.roles,
      permissions: user.permissions,
      lastLoginTime: user.lastLoginTime,
      status: user.status
    }
  }
}

/**
 * Mock 发送短信验证码
 */
export const mockSendSmsCode = async (data: { phone: string; type: string }): Promise<void> => {
  await delay(500)
  
  // 验证手机号格式
  if (!/^1[3-9]\d{9}$/.test(data.phone)) {
    throw new Error('手机号格式不正确')
  }
  
  console.log(`发送验证码到 ${data.phone}: 123456`) // 模拟发送验证码
  // 在实际项目中，这里应该调用短信服务
}

/**
 * Mock 获取用户信息
 */
export const mockGetUserInfo = async (token: string): Promise<UserInfo> => {
  await delay(300)
  
  // 简单的token解析
  const userId = token.split('_')[0]
  const user = mockUsers.find(u => u.id === userId)
  
  if (!user) {
    throw new Error('用户不存在')
  }
  
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    roles: user.roles,
    permissions: user.permissions,
    lastLoginTime: user.lastLoginTime,
    status: user.status
  }
}

/**
 * Mock 刷新token
 */
export const mockRefreshToken = async (refreshToken: string): Promise<{ token: string; expires: number }> => {
  await delay(200)
  
  // 简单的refresh token解析
  const parts = refreshToken.split('_')
  if (parts.length < 3 || parts[0] !== 'refresh') {
    throw new Error('无效的refresh token')
  }
  
  const userId = parts[1]
  const user = mockUsers.find(u => u.id === userId)
  
  if (!user) {
    throw new Error('用户不存在')
  }
  
  const newToken = generateToken(userId)
  
  return {
    token: newToken,
    expires: Date.now() + 2 * 60 * 60 * 1000
  }
}

/**
 * Mock 退出登录
 */
export const mockLogout = async (): Promise<void> => {
  await delay(200)
  // 在实际项目中，这里应该清除服务器端的session或token
  console.log('用户已退出登录')
}