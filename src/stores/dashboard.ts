import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as dashboardApi from '@/api/dashboard'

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

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats>({
    totalGoals: 0,
    completedGoals: 0,
    weeklyActiveDays: 0,
    totalLogs: 0,
    weeklyStudyHours: 0
  })
  
  const chartData = ref<ChartData>({
    labels: [],
    datasets: []
  })

  const fetchStats = async () => {
    try {
      const response = await dashboardApi.getStats()
      stats.value = response.data.data
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
      return Promise.reject(error)
    }
  }

  const fetchChartData = async () => {
    try {
      const response = await dashboardApi.getChartData()
      chartData.value = response.data.data
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to fetch chart data:', error)
      return Promise.reject(error)
    }
  }

  return {
    stats,
    chartData,
    fetchStats,
    fetchChartData
  }
})