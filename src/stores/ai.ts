import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as aiApi from '@/api/ai'

export interface AIConversation {
  id: number
  userId: number
  title: string
  messages: AIChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface AIChatMessage {
  id: number
  conversationId: number
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface AIRequest {
  message: string
  conversationId?: number
}

export interface AIResponse {
  conversationId: number
  message: string
  suggestions?: string[]
}

export const useAIStore = defineStore('ai', () => {
  const conversations = ref<AIConversation[]>([])
  const currentConversationId = ref<number | null>(null)

  const fetchConversations = async () => {
    try {
      const response = await aiApi.getConversations()
      conversations.value = response.data.data
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
      return Promise.reject(error)
    }
  }

  const createConversation = async (title: string) => {
    try {
      const response = await aiApi.createConversation({ title })
      conversations.value.push(response.data.data)
      currentConversationId.value = response.data.data.id
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to create conversation:', error)
      return Promise.reject(error)
    }
  }

  const sendMessage = async (message: string) => {
    try {
      const requestData: AIRequest = {
        message,
        conversationId: currentConversationId.value || undefined
      }
      
      const response = await aiApi.sendMessage(requestData)
      
      // 如果是新对话，添加到对话列表
      if (!currentConversationId.value) {
        const newConversation: AIConversation = {
          id: response.data.conversationId,
          userId: 0, // 这个值将在实际实现中从用户store获取
          title: message.substring(0, 30) + (message.length > 30 ? '...' : ''),
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        conversations.value.push(newConversation)
        currentConversationId.value = response.data.conversationId
      }
      
      // 更新当前对话的消息
      const conversation = conversations.value.find(c => c.id === response.data.conversationId)
      if (conversation) {
        conversation.messages.push({
          id: Date.now(), // 临时ID，实际实现中应由后端提供
          conversationId: response.data.conversationId,
          role: 'user',
          content: message,
          createdAt: new Date().toISOString()
        }, {
          id: Date.now() + 1, // 临时ID，实际实现中应由后端提供
          conversationId: response.data.conversationId,
          role: 'assistant',
          content: response.data.message,
          createdAt: new Date().toISOString()
        })
      }
      
      return Promise.resolve(response)
    } catch (error) {
      console.error('Failed to send message:', error)
      return Promise.reject(error)
    }
  }

  const setCurrentConversation = (id: number) => {
    currentConversationId.value = id
  }

  const getCurrentConversation = () => {
    if (currentConversationId.value) {
      return conversations.value.find(c => c.id === currentConversationId.value)
    }
    return null
  }

  return {
    conversations,
    currentConversationId,
    fetchConversations,
    createConversation,
    sendMessage,
    setCurrentConversation,
    getCurrentConversation
  }
})