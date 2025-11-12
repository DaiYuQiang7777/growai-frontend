# 📚 GrowAI 个人学习成长 AI 应用 - 前端开发文档

**版本：** v1.0  
**作者：** [dyq]  
**创建日期：** 2025年11月9日  
**最后更新：** 2025年11月9日  
**项目目标：** 构建一个集学习记录、目标管理、数据分析和 AI 辅助于一体的个人成长助手。

---

## 📖 1. 项目概述

### 1.1 项目背景
前端部分负责提供直观、易用的用户界面，与后端 API 交互，展示学习数据，实现用户操作。

### 1.2 核心功能
- **用户系统**：注册、登录、个人信息管理界面。
- **学习目标管理**：目标列表、创建/编辑/完成/删除界面。
- **学习日志记录**：日志列表、新增/编辑日志界面。
- **成长看板**：数据可视化图表（ECharts）。
- **AI 助手**：对话界面，显示 AI 回答。

---

## 🔧 2. 技术栈

| 技术 | 版本/说明 |
|------|----------|
| 前端框架 | Vue 3.4+ (Composition API) |
| 构建工具 | Vite 5.x |
| 语言 | TypeScript |
| 状态管理 | Pinia |
| 路由 | Vue Router 4.x |
| HTTP 客户端 | Axios |
| UI 组件库 | Element Plus / Naive UI |
| 图表库 | ECharts 5.x |
| 样式 | CSS / SCSS |

---

## 🗂️ 3. 项目结构

```
growai-frontend/
├── public/              # 静态资源 (favicon.ico, index.html)
├── src/
│   ├── assets/          # 静态资源 (图片, 样式文件)
│   ├── components/      # 全局复用组件 (e.g., PageHeader, ConfirmDialog)
│   ├── views/           # 页面组件 (e.g., Login.vue, Dashboard.vue, GoalList.vue)
│   ├── router/          # Vue Router 配置 (index.ts)
│   ├── stores/          # Pinia 状态管理 (user.ts, goal.ts, log.ts, ai.ts)
│   ├── api/             # API 请求封装 (auth.ts, goal.ts, log.ts, dashboard.ts, ai.ts)
│   ├── utils/           # 工具函数 (request.ts, dateUtils.ts)
│   ├── styles/          # 全局样式 (main.scss, variables.scss)
│   ├── types/           # TypeScript 类型定义 (api.d.ts, store.d.ts)
│   ├── App.vue          # 根组件
│   └── main.ts          # 应用入口
├── .env                 # 环境变量配置
├── .env.development     # 开发环境变量
├── .env.production      # 生产环境变量
├── index.html           # 主 HTML 文件
├── package.json         # 依赖和脚本
├── vite.config.ts       # Vite 构建配置
├── tsconfig.json        # TypeScript 配置
└── README.md
```

---

## 🌐 4. 路由设计

### 4.1 路由配置示例 (`src/router/index.ts`)
```typescript
import { createRouter, createWebHistory } from 'vue-router'
import Login from ' @/views/Login.vue'
import Register from ' @/views/Register.vue'
import Layout from ' @/views/Layout.vue' // 主布局组件，包含导航栏等
import Dashboard from ' @/views/Dashboard.vue'
import GoalList from ' @/views/GoalList.vue'
import LogList from ' @/views/LogList.vue'
import AIAssistant from ' @/views/AIAssistant.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: Layout, // 主布局
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true }
      },
      {
        path: 'goals',
        name: 'GoalList',
        component: GoalList,
        meta: { requiresAuth: true }
      },
      {
        path: 'logs',
        name: 'LogList',
        component: LogList,
        meta: { requiresAuth: true }
      },
      {
        path: 'ai',
        name: 'AIAssistant',
        component: AIAssistant,
        meta: { requiresAuth: true }
      },
      // ... 其他页面
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫示例
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
```

---

## 📦 5. 状态管理 (Pinia)

### 5.1 用户状态 (`src/stores/user.ts`)
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, register as registerApi } from ' @/api/auth'

interface User {
  id: number
  username: string
  email?: string
}

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))

  const login = async (username: string, password: string) => {
    try {
      const response = await loginApi(username, password)
      token.value = response.data.token
      user.value = response.data.user
      localStorage.setItem('token', token.value)
      return Promise.resolve(response)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  return {
    user,
    token,
    login,
    logout
  }
})
```

### 5.2 目标状态 (`src/stores/goal.ts`)
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as goalApi from ' @/api/goal'

interface Goal {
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
    } catch (error) {
      console.error('Failed to fetch goals:', error)
    }
  }

  const createGoal = async (goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await goalApi.createGoal(goalData)
      goals.value.push(response.data.data)
    } catch (error) {
      console.error('Failed to create goal:', error)
    }
  }

  // ... updateGoal, deleteGoal, etc.

  return {
    goals,
    fetchGoals,
    createGoal,
    // ... other actions
  }
})
```

---

## 🌐 6. API 封装

### 6.1 请求拦截器与响应拦截器 (`src/utils/request.ts`)
```typescript
import axios, { AxiosInstance } from 'axios'
import { useUserStore } from ' @/stores/user'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1', // 从环境变量读取
  timeout: 10000,
})

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 假设后端返回格式为 { code, message, data }
    if (response.data.code === 200) {
      return response.data
    } else {
      // 处理业务错误
      ElMessage.error(response.data.message || 'Request failed')
      return Promise.reject(new Error(response.data.message || 'Request failed'))
    }
  },
  (error) => {
    // 处理 HTTP 错误
    if (error.response?.status === 401) {
      // Token 过期或无效，跳转到登录页
      const userStore = useUserStore()
      userStore.logout()
      window.location.href = '/login'
    } else {
      ElMessage.error(error.response?.data?.message || 'Network Error')
    }
    return Promise.reject(error)
  }
)

export default service
```

### 6.2 认证 API (`src/api/auth.ts`)
```typescript
import request from ' @/utils/request'

export const login = (username: string, password: string) => {
  return request.post('/auth/login', { username, password })
}

export const register = (username: string, password: string, email: string) => {
  return request.post('/auth/register', { username, password, email })
}

export const logout = () => {
  return request.post('/auth/logout')
}
```

---

## 📄 7. 主要页面组件

### 7.1 登录页面 (`src/views/Login.vue`)
```vue
<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2>GrowAI - 登录</h2>
      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="用户名" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" :loading="loading">登录</el-button>
        </el-form-item>
      </el-form>
      <p>没有账号？<router-link to="/register">立即注册</router-link></p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from ' @/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const loading = ref(false)
const loginFormRef = ref()

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate()
  loading.value = true
  try {
    await userStore.login(loginForm.username, loginForm.password)
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    console.error('Login error:', error)
    ElMessage.error('登录失败，请检查用户名和密码')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f2f5;
}
.login-card {
  width: 400px;
  padding: 20px;
}
</style>
```

### 7.2 仪表盘页面 (`src/views/Dashboard.vue`)
```vue
<template>
  <div class="dashboard">
    <h1>我的成长看板</h1>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-title">目标总数</div>
          <div class="stat-value">{{ goalCount }}</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-title">已完成目标</div>
          <div class="stat-value">{{ completedGoalCount }}</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-title">本周学习天数</div>
          <div class="stat-value">{{ weeklyActiveDays }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="chart-card">
      <h3>学习活跃度</h3>
      <div ref="chartRef" style="height: 400px;"></div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from ' @/stores/dashboard'

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const dashboardStore = useDashboardStore()
const goalCount = ref(0)
const completedGoalCount = ref(0)
const weeklyActiveDays = ref(0)

onMounted(async () => {
  await dashboardStore.fetchStats()
  goalCount.value = dashboardStore.stats.totalGoals
  completedGoalCount.value = dashboardStore.stats.completedGoals
  weeklyActiveDays.value = dashboardStore.stats.weeklyActiveDays

  // 初始化 ECharts
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value)
    const option = {
      // ... ECharts 配置
    }
    chartInstance.setOption(option)
  }
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}
.stat-card {
  text-align: center;
}
.stat-title {
  font-size: 14px;
  color: #606266;
}
.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-top: 10px;
}
.chart-card {
  margin-top: 20px;
}
</style>
```

---

## ⚙️ 8. 环境变量

### 8.1 `.env.development`
```
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### 8.2 `.env.production`
```
VITE_API_BASE_URL=https://yourdomain.com/api/v1
```

---

## 🧪 9. 开发环境搭建

1. **安装 Node.js 18+**
2. **克隆项目代码**
3. **安装依赖**
   ```bash
   cd growai-frontend
   npm install
   ```
4. **配置环境变量** (见上文 `.env.development`)
5. **启动开发服务器**
   ```bash
   npm run dev
   ```
   应用将在 `http://localhost:5173` 启动。

---

## 🚀 10. 部署指南

1. **构建生产包**
   ```bash
   npm run build
   ```
2. **将 `dist` 目录下的文件部署到静态服务器或 CDN。**
3. **配置 Nginx 反向代理** (如果需要与后端部署在同一域名下，见后端文档)。

---

## 📋 11. 项目迭代计划

| 版本 | 计划功能 | 状态 |
|------|----------|------|
| v1.0 | 用户系统、目标管理、日志记录、基础看板、AI 问答 | ✅ 进行中 |
| v1.1 | 学习提醒、成就系统、更丰富的图表 | 📋 规划中 |
| v1.2 | 数据导出功能 | 📋 规划中 |

---

## 📝 12. 附录

### 12.1 常用命令
- **启动开发服务器:** `npm run dev`
- **构建生产包:** `npm run build`
- **检查代码:** `npm run lint`
- **类型检查:** `npm run type-check`

### 12.2 参考资料
- [Vue 3 官方文档](https://vuejs.org/)
- [Vite 官方文档](https://vitejs.dev/)
- [Element Plus 官方文档](https://element-plus.org/)
- [ECharts 官方文档](https://echarts.apache.org/)
- [Pinia 官方文档](https://pinia.vuejs.org/)