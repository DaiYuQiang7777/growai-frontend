import request from '@/utils/request'
import { User } from '@/stores/user'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
}

export const login = (username: string, password: string) => {
  return request.post<LoginResponse>('/auth/login', { username, password })
}

export const register = (username: string, password: string, email: string) => {
  return request.post('/auth/register', { username, password, email })
}

export const logout = () => {
  return request.post('/auth/logout')
}

export const getCurrentUser = () => {
  return request.get<User>('/auth/me')
}