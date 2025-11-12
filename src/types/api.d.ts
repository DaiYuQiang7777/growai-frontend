// API 相关类型定义

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PaginationParams {
  page: number
  size: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  size: number
}