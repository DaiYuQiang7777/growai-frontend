<template>
  <div class="home">
    <h1>GrowAI 前端测试</h1>
    <p>当前页面用于测试应用的基本功能和组件。</p>
    
    <div class="test-section">
      <h2>功能测试</h2>
      <ul>
        <li>✅ 项目结构已建立</li>
        <li>✅ 路由配置完成</li>
        <li>✅ 状态管理 (Pinia) 已配置</li>
        <li>✅ API 请求封装完成</li>
        <li>✅ UI 组件库 (Element Plus) 已集成</li>
        <li>✅ 图表库 (ECharts) 已集成</li>
        <li>✅ 布局组件完成</li>
        <li>✅ 用户认证页面完成</li>
        <li>✅ 仪表盘页面完成</li>
        <li>✅ 目标管理页面完成</li>
        <li>✅ 学习日志页面完成</li>
        <li>✅ AI 助手页面完成</li>
      </ul>
    </div>
    
    <div class="test-section">
      <h2>快速导航</h2>
      <div class="nav-buttons">
        <el-button type="primary" @click="goToRoute('/')">仪表盘</el-button>
        <el-button type="primary" @click="goToRoute('/goals')">目标管理</el-button>
        <el-button type="primary" @click="goToRoute('/logs')">学习日志</el-button>
        <el-button type="primary" @click="goToRoute('/ai')">AI 助手</el-button>
        <el-button type="primary" @click="goToRoute('/login')">登录</el-button>
        <el-button type="primary" @click="goToRoute('/register')">注册</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goToRoute = (path: string) => {
  router.push(path)
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.home {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;

  h1 {
    color: $text-primary-color;
    text-align: center;
  }

  .test-section {
    margin-bottom: 30px;

    h2 {
      color: $text-primary-color;
      border-bottom: 1px solid $border-color;
      padding-bottom: 10px;
    }

    ul {
      padding-left: 20px;

      li {
        line-height: 2;
        color: $text-primary-color;
      }
    }
  }

  .nav-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    .el-button {
      margin-bottom: 10px;
    }
  }
}
</style>