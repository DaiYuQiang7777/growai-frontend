<template>
  <div ref="chartRef" :style="{ width: width, height: height }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface Props {
  option: EChartsOption
  width?: string
  height?: string
  notMerge?: boolean
  lazyUpdate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '400px',
  notMerge: false,
  lazyUpdate: false
})

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

onMounted(() => {
  initChart()
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
})

const initChart = () => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value)
    updateChart()
    
    // 监听窗口大小变化，自动调整图表大小
    window.addEventListener('resize', handleResize)
  }
}

const updateChart = () => {
  if (chartInstance) {
    chartInstance.setOption(props.option, props.notMerge, props.lazyUpdate)
  }
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 监听option变化，更新图表
defineExpose({
  updateChart,
  getChartInstance: () => chartInstance
})
</script>