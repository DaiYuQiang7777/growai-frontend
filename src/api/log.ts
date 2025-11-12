import request from '@/utils/request'
import { Log } from '@/stores/log'

export interface CreateLogRequest {
  title: string
  content: string
  goalId?: number
}

export interface UpdateLogRequest {
  title?: string
  content?: string
  goalId?: number
}

export const getLogs = () => {
  return request.get<{ data: Log[] }>('/logs')
}

export const getLogById = (id: number) => {
  return request.get<{ data: Log }>(`/logs/${id}`)
}

export const createLog = (logData: CreateLogRequest) => {
  return request.post<{ data: Log }>('/logs', logData)
}

export const updateLog = (id: number, logData: UpdateLogRequest) => {
  return request.put<{ data: Log }>(`/logs/${id}`, logData)
}

export const deleteLog = (id: number) => {
  return request.delete(`/logs/${id}`)
}