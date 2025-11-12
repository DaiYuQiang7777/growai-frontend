import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as goalApi from '@/api/goal'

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

export const useGoalStore = defineStore('goal', () => {
  const goals = ref<Goal[]>([])

  const fetchGoals = async () => {
    try {
      const response = await goalApi.getGoals()
      goals.value = response.data.data
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to fetch goals:', error)
      return Promise.reject(error)
    }
  }

  const createGoal = async (goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    try {
      const response = await goalApi.createGoal(goalData)
      goals.value.push(response.data.data)
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to create goal:', error)
      return Promise.reject(error)
    }
  }

  const updateGoal = async (id: number, goalData: Partial<Omit<Goal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) => {
    try {
      const response = await goalApi.updateGoal(id, goalData)
      const index = goals.value.findIndex(goal => goal.id === id)
      if (index !== -1) {
        goals.value[index] = { ...goals.value[index], ...response.data.data }
      }
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to update goal:', error)
      return Promise.reject(error)
    }
  }

  const deleteGoal = async (id: number) => {
    try {
      const response = await goalApi.deleteGoal(id)
      goals.value = goals.value.filter(goal => goal.id !== id)
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to delete goal:', error)
      return Promise.reject(error)
    }
  }

  const getGoalById = (id: number) => {
    return goals.value.find(goal => goal.id === id)
  }

  return {
    goals,
    fetchGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    getGoalById
  }
})