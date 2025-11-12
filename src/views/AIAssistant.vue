<template>
  <div class="ai-assistant">
    <div class="header">
      <h2>AI 学习助手</h2>
    </div>

    <!-- 会话列表 -->
    <el-drawer
      v-model="drawerVisible"
      direction="ltr"
      size="250px"
      :with-header="false"
      class="conversation-drawer"
    >
      <div class="drawer-header">
        <h3>对话历史</h3>
        <el-button type="primary" @click="createNewConversation">新建对话</el-button>
      </div>
      <div class="conversation-list">
        <div 
          v-for="conversation in aiStore.conversations" 
          :key="conversation.id"
          class="conversation-item"
          :class="{ active: aiStore.currentConversationId === conversation.id }"
          @click="selectConversation(conversation.id)"
        >
          <div class="conversation-title">{{ conversation.title }}</div>
          <div class="conversation-date">{{ formatDate(conversation.createdAt) }}</div>
        </div>
        <div v-if="aiStore.conversations.length === 0" class="no-conversations">
          暂无对话记录
        </div>
      </div>
    </el-drawer>

    <!-- 聊天主区域 -->
    <div class="chat-container">
      <div class="chat-header">
        <el-button 
          icon="Menu" 
          @click="drawerVisible = true" 
          class="menu-button"
        />
        <span class="chat-title">
          {{ currentConversation?.title || '与AI助手对话' }}
        </span>
        <el-button 
          type="primary" 
          @click="createNewConversation"
          class="new-conversation-button"
        >
          新建对话
        </el-button>
      </div>

      <!-- 消息列表 -->
      <div class="messages-container" ref="messagesContainerRef">
        <div 
          v-for="message in currentConversation?.messages || []" 
          :key="message.id"
          class="message"
          :class="{ 'user-message': message.role === 'user', 'ai-message': message.role === 'assistant' }"
        >
          <div class="message-avatar">
            <el-avatar :icon="message.role === 'user' ? User : ChatDotRound" :size="30" />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              {{ message.content }}
            </div>
            <div class="message-time">
              {{ formatTime(message.createdAt) }}
            </div>
          </div>
        </div>
        <div v-if="loading" class="message ai-message">
          <div class="message-avatar">
            <el-avatar :icon="ChatDotRound" :size="30" />
          </div>
          <div class="message-content">
            <div class="message-bubble typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="input-container">
        <el-input
          v-model="inputMessage"
          placeholder="输入消息..."
          :rows="2"
          type="textarea"
          resize="none"
          maxlength="1000"
          show-word-limit
          @keyup.enter="sendMessage"
          :disabled="loading"
          class="message-input"
        />
        <el-button 
          type="primary" 
          @click="sendMessage" 
          :loading="loading"
          :disabled="!inputMessage.trim() || loading"
          class="send-button"
        >
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  User, 
  ChatDotRound, 
  Menu 
} from '@element-plus/icons-vue'
import { useAIStore } from '@/stores/ai'
import { formatDate, formatTime } from '@/utils/dateUtils'

const aiStore = useAIStore()

// 抽屉和会话列表
const drawerVisible = ref(false)

// 消息相关
const inputMessage = ref('')
const loading = ref(false)
const messagesContainerRef = ref<HTMLDivElement>()

// 获取当前对话
const currentConversation = ref(aiStore.getCurrentConversation())

// 创建新对话
const createNewConversation = async () => {
  try {
    await aiStore.createConversation('新的对话')
    ElMessage.success('新对话已创建')
    drawerVisible.value = false
  } catch (error) {
    console.error('Failed to create conversation:', error)
    ElMessage.error('创建新对话失败')
  }
}

// 选择对话
const selectConversation = async (id: number) => {
  try {
    aiStore.setCurrentConversation(id)
    drawerVisible.value = false
  } catch (error) {
    console.error('Failed to select conversation:', error)
    ElMessage.error('选择对话失败')
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || loading.value) {
    return
  }

  const message = inputMessage.value.trim()
  inputMessage.value = ''
  
  try {
    loading.value = true
    await aiStore.sendMessage(message)
  } catch (error) {
    console.error('Failed to send message:', error)
    ElMessage.error('发送消息失败')
  } finally {
    loading.value = false
  }
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainerRef.value) {
    messagesContainerRef.value.scrollTop = messagesContainerRef.value.scrollHeight
  }
}

// 监听当前对话变化
watch(() => aiStore.getCurrentConversation(), (newConversation) => {
  currentConversation.value = newConversation
  scrollToBottom()
}, { deep: true })

// 监听消息列表变化
watch(() => currentConversation.value?.messages, () => {
  scrollToBottom()
}, { deep: true })

// 组件挂载时获取对话列表
onMounted(async () => {
  try {
    await aiStore.fetchConversations()
    
    // 如果没有当前对话，创建一个新对话
    if (!aiStore.currentConversationId && aiStore.conversations.length === 0) {
      await createNewConversation()
    } else if (!aiStore.currentConversationId && aiStore.conversations.length > 0) {
      // 如果有历史对话，选择第一个
      aiStore.setCurrentConversation(aiStore.conversations[0].id)
    }
  } catch (error) {
    console.error('Failed to initialize AI assistant:', error)
    ElMessage.error('初始化AI助手失败')
  }
})
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.ai-assistant {
  height: calc(100vh - 60px - 40px); // 减去header和页面padding
  display: flex;
  flex-direction: column;

  .header {
    h2 {
      margin: 0;
      color: $text-primary-color;
    }
  }
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  border-radius: $border-radius;
  overflow: hidden;

  .chat-header {
    display: flex;
    align-items: center;
    padding: 0 15px;
    height: 50px;
    background-color: $card-bg-color;
    border-bottom: 1px solid $border-color;

    .menu-button {
      margin-right: 10px;
    }

    .chat-title {
      flex: 1;
      font-weight: bold;
      color: $text-primary-color;
    }

    .new-conversation-button {
      margin-left: 10px;
    }
  }

  .messages-container {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    
    .message {
      display: flex;
      margin-bottom: 15px;
      align-items: flex-start;

      .message-avatar {
        margin-right: 10px;
      }

      .message-content {
        display: flex;
        flex-direction: column;

        .message-bubble {
          padding: 12px 16px;
          border-radius: $border-radius;
          max-width: 70%;
          word-wrap: break-word;
          position: relative;

          &.typing {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;

            span {
              width: 8px;
              height: 8px;
              margin: 0 2px;
              background-color: $text-secondary-color;
              border-radius: 50%;
              display: inline-block;
              animation: typing 1.4s infinite ease-in-out;
            }

            span:nth-child(1) {
              animation-delay: 0s;
            }

            span:nth-child(2) {
              animation-delay: 0.2s;
            }

            span:nth-child(3) {
              animation-delay: 0.4s;
            }
          }

          @keyframes typing {
            0%, 60%, 100% {
              transform: translateY(0);
            }
            30% {
              transform: translateY(-5px);
            }
          }
        }

        .message-time {
          font-size: 12px;
          color: $text-secondary-color;
          margin-top: 5px;
          margin-left: 8px;
        }
      }

      &.user-message {
        align-self: flex-end;
        flex-direction: row-reverse;

        .message-avatar {
          margin-right: 0;
          margin-left: 10px;
        }

        .message-content {
          align-items: flex-end;

          .message-bubble {
            background-color: $primary-color;
            color: white;
            border-bottom-right-radius: 0;
          }
        }
      }

      &.ai-message {
        .message-bubble {
          background-color: $card-bg-color;
          border: 1px solid $border-color;
          border-bottom-left-radius: 0;
        }
      }
    }
  }

  .input-container {
    padding: 15px;
    background-color: $card-bg-color;
    border-top: 1px solid $border-color;
    display: flex;

    .message-input {
      flex: 1;
      margin-right: 10px;

      :deep(.el-textarea__inner) {
        border-radius: $border-radius;
      }
    }

    .send-button {
      align-self: flex-end;
    }
  }
}

.conversation-drawer {
  :deep(.el-drawer__body) {
    padding: 0;
  }

  .drawer-header {
    padding: 15px;
    border-bottom: 1px solid $border-color;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      color: $text-primary-color;
    }
  }

  .conversation-list {
    padding: 10px 0;

    .conversation-item {
      padding: 12px 15px;
      border-bottom: 1px solid $border-color;
      cursor: pointer;
      transition: background-color 0.2s;

      &.active {
        background-color: rgba($primary-color, 0.1);
      }

      &:hover {
        background-color: #f5f7fa;
      }

      .conversation-title {
        font-weight: 500;
        color: $text-primary-color;
        margin-bottom: 5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .conversation-date {
        font-size: 12px;
        color: $text-secondary-color;
      }
    }

    .no-conversations {
      padding: 20px;
      text-align: center;
      color: $text-secondary-color;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .chat-header {
    padding: 0 10px !important;
  }
  
  .messages-container {
    padding: 10px !important;
  }
  
  .input-container {
    padding: 10px !important;
  }
}
</style>