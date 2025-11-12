<template>
  <div class="dashboard">
    <h1 class="page-title">我的成长看板</h1>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="6" :md="6" :lg="6" v-for="stat in statsList" :key="stat.key">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :class="stat.iconClass">
              <component :is="stat.icon" />
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-value">{{ stat.value }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :sm="24" :md="16" :lg="16">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>学习活跃度趋势</span>
            </div>
          </template>
          <ECharts :option="trendChartOption" height="400px" />
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="24" :md="8" :lg="8">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>目标完成情况</span>
            </div>
          </template>
          <ECharts :option="pieChartOption" height="400px" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近目标和日志 -->
    <el-row :gutter="20" class="data-row">
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="data-card">
          <template #header>
            <div class="data-header">
              <span>最近目标</span>
              <el-button type="text" @click="goToGoals">查看全部</el-button>
            </div>
          </template>
          <div class="data-list">
            <div
              v-for="goal in recentGoals"
              :key="goal.id"
              class="data-item"
              @click="goToGoals"
            >
              <div class="data-item-title">{{ goal.title }}</div>
              <div class="data-item-status">
                <el-tag
                  :type="goal.status === 'COMPLETED' ? 'success' : goal.status === 'ABANDONED' ? 'danger' : 'warning'"
                  size="small"
                >
                  {{ goal.status === 'ACTIVE' ? '进行中' : goal.status === 'COMPLETED' ? '已完成' : '已放弃' }}
                </el-tag>
              </div>
            </div>
            <div v-if="recentGoals.length === 0" class="no-data">暂无目标数据</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="12" :lg="12">
        <el-card class="data-card">
          <template #header>
            <div class="data-header">
              <span>最近日志</span>
              <el-button type="text" @click="goToLogs">查看全部</el-button>
            </div>
          </template>
          <div class="data-list">
            <div
              v-for="log in recentLogs"
              :key="log.id"
              class="data-item"
              @click="goToLogs"
            >
              <div class="data-item-title">{{ log.title }}</div>
              <div class="data-item-date">{{ formatDate(log.createdAt) }}</div>
            </div>
            <div v-if="recentLogs.length === 0" class="no-data">暂无日志数据</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { useGoalStore } from '@/stores/goal'
import { useLogStore } from '@/stores/log'
import { Goal, Log } from '@/stores/goal'
import { formatDate } from '@/utils/dateUtils'
import {
  Tickets,
  SuccessFilled,
  Clock,
  Document
} from '@element-plus/icons-vue'
import ECharts from '@/components/ECharts.vue'

const router = useRouter()
const dashboardStore = useDashboardStore()
const goalStore = useGoalStore()
const logStore = useLogStore()

// 统计数据
const statsList = ref([
  { key: 'totalGoals', title: '目标总数', value: 0, icon: Tickets, iconClass: 'icon-blue' },
  { key: 'completedGoals', title: '已完成目标', value: 0, icon: SuccessFilled, iconClass: 'icon-green' },
  { key: 'weeklyActiveDays', title: '本周学习天数', value: 0, icon: Clock, iconClass: 'icon-orange' },
  { key: 'totalLogs', title: '学习日志数', value: 0, icon: Document, iconClass: 'icon-purple' }
])

// 最近数据
const recentGoals = ref<Goal[]>([])
const recentLogs = ref<Log[]>([])

// 趋势图选项
const trendChartOption = computed(() => {
  // 准备趋势图数据 - 这里使用模拟数据，实际项目中应从API获取
  const mockStudyHours = [12, 8, 6, 15, 18, 20, 14] // 一周的学习小时数
  const mockStudyDays = [1, 0, 1, 1, 1, 1, 1] // 一周的学习天数
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['学习时间(小时)', '学习天数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    toolbox: {
      feature: {
        saveAsImage: {}
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: weekdays
    },
    yAxis: [
      {
        type: 'value',
        name: '小时',
        position: 'left',
        alignTicks: true,
        axisLine: {
          show: true,
          onZero: true,
        },
      },
      {
        type: 'value',
        name: '天数',
        position: 'right',
        alignTicks: true,
        axisLine: {
          show: true,
          onZero: true,
        },
      }
    ],
    series: [
      {
        name: '学习时间(小时)',
        type: 'line',
        yAxisIndex: 0,
        data: mockStudyHours,
        smooth: true,
        lineStyle: {
          color: '#409eff',
        },
        itemStyle: {
          color: '#409eff',
        }
      },
      {
        name: '学习天数',
        type: 'line',
        yAxisIndex: 1,
        data: mockStudyDays,
        smooth: true,
        lineStyle: {
          color: '#67c23a',
        },
        itemStyle: {
          color: '#67c23a',
        }
      }
    ]
  }
})

// 饼图选项
const pieChartOption = computed(() => {
  const completedGoals = goalStore.goals.filter(g => g.status === 'COMPLETED').length
  const activeGoals = goalStore.goals.filter(g => g.status === 'ACTIVE').length
  const abandonedGoals = goalStore.goals.filter(g => g.status === 'ABANDONED').length

  return {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '目标状态',
        type: 'pie',
        radius: '50%',
        data: [
          { value: completedGoals, name: '已完成' },
          { value: activeGoals, name: '进行中' },
          { value: abandonedGoals, name: '已放弃' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
})

// 获取数据
const fetchData = async () => {
  try {
    // 获取统计信息
    await dashboardStore.fetchStats()
    statsList.value[0].value = dashboardStore.stats.totalGoals
    statsList.value[1].value = dashboardStore.stats.completedGoals
    statsList.value[2].value = dashboardStore.stats.weeklyActiveDays
    statsList.value[3].value = dashboardStore.stats.totalLogs

    // 获取最近的目标和日志
    await goalStore.fetchGoals()
    recentGoals.value = [...goalStore.goals].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).slice(0, 5)

    await logStore.fetchLogs()
    recentLogs.value = [...logStore.logs].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).slice(0, 5)
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  }
}

// 页面跳转
const goToGoals = () => {
  router.push('/goals')
}

const goToLogs = () => {
  router.push('/logs')
}

onMounted(async () => {
  await fetchData()
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.dashboard {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: $text-primary-color;
}

.stats-row {
  margin-bottom: 20px;

  .stat-card {
    height: 100px;
    cursor: pointer;

    .stat-content {
      display: flex;
      align-items: center;

      .stat-icon {
        width: 60px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        margin-right: 15px;
        font-size: 24px;

        &.icon-blue {
          background-color: rgba(64, 158, 255, 0.1);
          color: $primary-color;
        }

        &.icon-green {
          background-color: rgba(103, 194, 58, 0.1);
          color: $success-color;
        }

        &.icon-orange {
          background-color: rgba(230, 162, 60, 0.1);
          color: $warning-color;
        }

        &.icon-purple {
          background-color: rgba(194, 123, 160, 0.1);
          color: #c27ba0;
        }
      }

      .stat-info {
        flex: 1;

        .stat-title {
          font-size: 14px;
          color: $text-secondary-color;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          margin-top: 5px;
          color: $text-primary-color;
        }
      }
    }
  }
}

.chart-row {
  margin-bottom: 20px;

  .chart-card {
    .chart-header {
      font-weight: bold;
    }

    .chart-container {
      height: 400px;
    }
  }
}

.data-row {
  .data-card {
    .data-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      span {
        font-weight: bold;
      }
    }

    .data-list {
      .data-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid $border-color;
        cursor: pointer;

        &:hover {
          background-color: #f5f7fa;
        }

        &:last-child {
          border-bottom: none;
        }

        .data-item-title {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .data-item-status,
        .data-item-date {
          color: $text-secondary-color;
          font-size: 12px;
        }
      }

      .no-data {
        text-align: center;
        color: $text-secondary-color;
        padding: 20px 0;
      }
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .stat-card {
    margin-bottom: 10px;
  }

  .chart-container {
    height: 300px !important;
  }
}
</style>