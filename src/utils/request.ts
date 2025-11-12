import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1', // 从环境变量读取
  timeout: 10000,
})

// 请求拦截器
service.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const userStore = useUserStore()
    if (userStore.token) {
      if (config.headers) {
        config.headers.Authorization = `Bearer ${userStore.token}`
      } else {
        config.headers = {
          Authorization: `Bearer ${userStore.token}`
        }
      }
    }
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 假设后端返回格式为 { code, message, data }
    if (response.data.code === 200 || response.status === 200) {
      return response
    } else {
      // 处理业务错误
      ElMessage.error(response.data.message || 'Request failed')
      return Promise.reject(new Error(response.data.message || 'Request failed'))
    }
  },
  (error) => {
    // 处理 HTTP 错误
    if (error.response?.status === 401) {
      // Token 过期或无效，跳转到登录页
      const userStore = useUserStore()
      userStore.logout()
      window.location.href = '/login'
      ElMessage.error('登录已过期，请重新登录')
    } else if (error.response?.status === 403) {
      ElMessage.error('没有权限访问此资源')
    } else if (error.response?.status === 500) {
      ElMessage.error('服务器内部错误')
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      ElMessage.error('请求超时')
    } else {
      ElMessage.error(error.response?.data?.message || error.message || 'Network Error')
    }
    return Promise.reject(error)
  }
)

export default service