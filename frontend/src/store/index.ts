import { defineStore } from 'pinia'
import { loginByPassword, loginBySms, getUserInfo, logout as logoutApi, type LoginParams, type SmsLoginParams, type UserInfo } from '@/api/auth'
import { ElMessage } from 'element-plus'

interface UserState {
  token: string
  refreshToken: string
  userInfo: UserInfo | null
  permissions: string[]
  roles: string[]
}

// 用户状态管理
export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: localStorage.getItem('token') || '',
    refreshToken: localStorage.getItem('refreshToken') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null'),
    permissions: JSON.parse(localStorage.getItem('permissions') || '[]'),
    roles: JSON.parse(localStorage.getItem('roles') || '[]')
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token && !!state.userInfo,
    username: (state) => state.userInfo?.username || '',
    nickname: (state) => state.userInfo?.nickname || '',
    avatar: (state) => state.userInfo?.avatar || '',
    hasPermission: (state) => (permission: string) => state.permissions.includes(permission),
    hasRole: (state) => (role: string) => state.roles.includes(role),
    hasAnyPermission: (state) => (permissions: string[]) => permissions.some(p => state.permissions.includes(p)),
    hasAnyRole: (state) => (roles: string[]) => roles.some(r => state.roles.includes(r))
  },
  
  actions: {
    // 密码登录
    async loginByPassword(loginData: LoginParams) {
      try {
        console.log('开始登录...', loginData)
        const result = await loginByPassword(loginData)
        console.log('登录API返回结果:', result)
        // API返回的数据结构是 {code, message, data: {token, refreshToken, user}}
        this.setUserData(result.data)
        console.log('用户数据设置完成')
        ElMessage.success('登录成功')
        return result
      } catch (error) {
        console.error('登录过程中出错:', error)
        ElMessage.error('登录失败，请检查用户名和密码')
        throw error
      }
    },

    // 短信登录
    async loginBySms(smsData: SmsLoginParams) {
      try {
        const result = await loginBySms(smsData)
        this.setUserData(result.data)
        ElMessage.success('登录成功')
        return result
      } catch (error) {
        ElMessage.error('短信登录失败，请检查手机号和验证码')
        throw error
      }
    },

    // 设置用户数据
    setUserData(data: { token: string; refreshToken: string; user: UserInfo }) {
      this.token = data.token
      this.refreshToken = data.refreshToken
      this.userInfo = data.user
      this.permissions = data.user.permissions || []
      this.roles = data.user.roles || []

      // 持久化存储
      localStorage.setItem('token', data.token)
      localStorage.setItem('refreshToken', data.refreshToken)
      localStorage.setItem('userInfo', JSON.stringify(data.user))
      localStorage.setItem('permissions', JSON.stringify(data.user.permissions || []))
      localStorage.setItem('roles', JSON.stringify(data.user.roles || []))
    },

    // 获取用户信息
    async fetchUserInfo() {
      try {
        const userInfo = await getUserInfo()
        this.userInfo = userInfo
        this.permissions = userInfo.permissions || []
        this.roles = userInfo.roles || []
        
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        localStorage.setItem('permissions', JSON.stringify(userInfo.permissions || []))
        localStorage.setItem('roles', JSON.stringify(userInfo.roles || []))
        
        return userInfo
      } catch (error) {
        this.logout()
        throw error
      }
    },
    
    // 设置token
    setToken(token: string) {
      this.token = token
      localStorage.setItem('token', token)
    },
    
    // 设置用户信息
    setUserInfo(userInfo: UserInfo) {
      this.userInfo = userInfo
      this.permissions = userInfo.permissions || []
      this.roles = userInfo.roles || []
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
      localStorage.setItem('permissions', JSON.stringify(userInfo.permissions || []))
      localStorage.setItem('roles', JSON.stringify(userInfo.roles || []))
    },
    
    // 登出
    async logout() {
      try {
        // 调用登出接口
        await logoutApi()
      } catch (error) {
        console.warn('登出接口调用失败:', error)
      } finally {
        // 清除本地数据
        this.token = ''
        this.refreshToken = ''
        this.userInfo = null
        this.permissions = []
        this.roles = []
        
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('permissions')
        localStorage.removeItem('roles')
        
        ElMessage.success('已退出登录')
      }
    },

    // 检查权限
    checkPermission(permission: string): boolean {
      return this.permissions.includes(permission)
    },

    // 检查角色
    checkRole(role: string): boolean {
      return this.roles.includes(role)
    }
  }
})

// 应用状态管理
export const useAppStore = defineStore('app', {
  state: () => ({
    sidebarCollapsed: false,
    theme: 'light',
    language: 'zh-cn',
    visitedViews: [] as any[],
    cachedViews: [] as string[]
  }),
  
  actions: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    
    setSidebarCollapsed(collapsed: boolean) {
      this.sidebarCollapsed = collapsed
    },
    
    setTheme(theme: string) {
      this.theme = theme
      document.documentElement.setAttribute('data-theme', theme)
    },
    
    addVisitedView(view: any) {
      if (this.visitedViews.some(v => v.path === view.path)) return
      this.visitedViews.push(view)
    },
    
    delVisitedView(view: any) {
      const index = this.visitedViews.findIndex(v => v.path === view.path)
      if (index > -1) {
        this.visitedViews.splice(index, 1)
      }
    },
    
    addCachedView(viewName: string) {
      if (this.cachedViews.includes(viewName)) return
      this.cachedViews.push(viewName)
    },
    
    delCachedView(viewName: string) {
      const index = this.cachedViews.indexOf(viewName)
      if (index > -1) {
        this.cachedViews.splice(index, 1)
      }
    }
  }
})