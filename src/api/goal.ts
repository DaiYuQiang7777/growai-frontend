import request from '@/utils/request'
import { Goal } from '@/stores/goal'

export interface CreateGoalRequest {
  title: string
  description?: string
  dueDate?: string
}

export interface UpdateGoalRequest {
  title?: string
  description?: string
  dueDate?: string
  status?: 'ACTIVE' | 'COMPLETED' | 'ABANDONED'
}

export const getGoals = () => {
  return request.get<{ data: Goal[] }>('/goals')
}

export const getGoalById = (id: number) => {
  return request.get<{ data: Goal }>(`/goals/${id}`)
}

export const createGoal = (goalData: CreateGoalRequest) => {
  return request.post<{ data: Goal }>('/goals', goalData)
}

export const updateGoal = (id: number, goalData: UpdateGoalRequest) => {
  return request.put<{ data: Goal }>(`/goals/${id}`, goalData)
}

export const deleteGoal = (id: number) => {
  return request.delete(`/goals/${id}`)
}