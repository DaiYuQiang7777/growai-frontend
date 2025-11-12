import request from '@/utils/request'
import { AIConversation, AIRequest, AIResponse } from '@/stores/ai'

export interface CreateConversationRequest {
  title: string
}

export const getConversations = () => {
  return request.get<{ data: AIConversation[] }>('/ai/conversations')
}

export const getConversationById = (id: number) => {
  return request.get<{ data: AIConversation }>(`/ai/conversations/${id}`)
}

export const createConversation = (req: CreateConversationRequest) => {
  return request.post<{ data: AIConversation }>('/ai/conversations', req)
}

export const sendMessage = (req: AIRequest) => {
  return request.post<AIResponse>('/ai/chat', req)
}