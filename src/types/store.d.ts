// Store 相关类型定义

export interface User {
  id: number
  username: string
  email?: string
  createdAt?: string
  updatedAt?: string
}

export interface Goal {
  id: number
  userId: number
  title: string
  description?: string
  dueDate?: string // ISO Date String
  status: 'ACTIVE' | 'COMPLETED' | 'ABANDONED'
  createdAt: string
  updatedAt: string
}

export interface Log {
  id: number
  userId: number
  goalId?: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalGoals: number
  completedGoals: number
  weeklyActiveDays: number
  totalLogs: number
  weeklyStudyHours: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    name: string
    data: number[]
  }[]
}

export interface AIConversation {
  id: number
  userId: number
  title: string
  messages: AIChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface AIChatMessage {
  id: number
  conversationId: number
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface AIRequest {
  message: string
  conversationId?: number
}

export interface AIResponse {
  conversationId: number
  message: string
  suggestions?: string[]
}