import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as authApi from '@/api/auth'

export interface User {
  id: number
  username: string
  email?: string
  createdAt?: string
  updatedAt?: string
}

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))

  const login = async (username: string, password: string) => {
    try {
      const response = await authApi.login(username, password)
      token.value = response.data.token
      user.value = response.data.user
      localStorage.setItem('token', token.value)
      return Promise.resolve(response)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  const register = async (username: string, password: string, email: string) => {
    try {
      const response = await authApi.register(username, password, email)
      return Promise.resolve(response)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  const checkAuth = () => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      token.value = storedToken
      // 这里可以根据需要重新获取用户信息
    }
    return !!token.value
  }

  return {
    user,
    token,
    login,
    register,
    logout,
    checkAuth
  }
})