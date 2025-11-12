<template>
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-left">
        <h2 class="logo">GrowAI</h2>
      </div>
      <div class="header-right">
        <el-dropdown @command="handleUserCommand">
          <span class="el-dropdown-link">
            {{ userStore.user?.username || '用户' }}
            <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人资料</el-dropdown-item>
              <el-dropdown-item command="settings">设置</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <!-- 主体内容 -->
    <el-container class="main-container">
      <!-- 侧边栏 -->
      <el-aside width="200px" class="sidebar">
        <el-menu
          :default-active="$route.path"
          class="sidebar-menu"
          :router="true"
          :collapse="false"
        >
          <el-menu-item index="/">
            <el-icon><house /></el-icon>
            <span>仪表盘</span>
          </el-menu-item>
          <el-menu-item index="/goals">
            <el-icon><list /></el-icon>
            <span>目标管理</span>
          </el-menu-item>
          <el-menu-item index="/logs">
            <el-icon><document /></el-icon>
            <span>学习日志</span>
          </el-menu-item>
          <el-menu-item index="/ai">
            <el-icon><chat-line-round /></el-icon>
            <span>AI 助手</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 内容区 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { 
  ArrowDown, 
  House, 
  List, 
  Document, 
  ChatLineRound 
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const handleUserCommand = (command: string) => {
  switch (command) {
    case 'profile':
      // 跳转到个人资料页
      break
    case 'settings':
      // 跳转到设置页
      break
    case 'logout':
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
      break
    default:
      break
  }
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: $card-bg-color;
  padding: 0 20px;
  border-bottom: 1px solid $border-color;
  height: $header-height !important;

  .header-left {
    display: flex;
    align-items: center;

    .logo {
      font-size: 20px;
      font-weight: bold;
      color: $primary-color;
    }
  }

  .header-right {
    .el-dropdown-link {
      cursor: pointer;
      display: flex;
      align-items: center;
    }
  }
}

.main-container {
  flex: 1;
  overflow: hidden;

  .sidebar {
    background-color: $card-bg-color;
    border-right: 1px solid $border-color;

    .sidebar-menu {
      border: none;
      height: 100%;
    }
  }

  .main-content {
    background-color: $main-bg-color;
    padding: 20px;
    overflow-y: auto;
  }
}
</style>