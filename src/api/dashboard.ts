import request from '@/utils/request'
import { DashboardStats, ChartData } from '@/stores/dashboard'

export const getStats = () => {
  return request.get<{ data: DashboardStats }>('/dashboard/stats')
}

export const getChartData = () => {
  return request.get<{ data: ChartData }>('/dashboard/chart-data')
}