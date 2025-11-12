import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as logApi from '@/api/log'

export interface Log {
  id: number
  userId: number
  goalId?: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export const useLogStore = defineStore('log', () => {
  const logs = ref<Log[]>([])

  const fetchLogs = async () => {
    try {
      const response = await logApi.getLogs()
      logs.value = response.data.data
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to fetch logs:', error)
      return Promise.reject(error)
    }
  }

  const createLog = async (logData: Omit<Log, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    try {
      const response = await logApi.createLog(logData)
      logs.value.push(response.data.data)
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to create log:', error)
      return Promise.reject(error)
    }
  }

  const updateLog = async (id: number, logData: Partial<Omit<Log, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) => {
    try {
      const response = await logApi.updateLog(id, logData)
      const index = logs.value.findIndex(log => log.id === id)
      if (index !== -1) {
        logs.value[index] = { ...logs.value[index], ...response.data.data }
      }
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to update log:', error)
      return Promise.reject(error)
    }
  }

  const deleteLog = async (id: number) => {
    try {
      const response = await logApi.deleteLog(id)
      logs.value = logs.value.filter(log => log.id !== id)
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to delete log:', error)
      return Promise.reject(error)
    }
  }

  const getLogById = (id: number) => {
    return logs.value.find(log => log.id === id)
  }

  return {
    logs,
    fetchLogs,
    createLog,
    updateLog,
    deleteLog,
    getLogById
  }
})