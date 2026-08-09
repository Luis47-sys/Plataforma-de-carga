/**
 * CargaYa — Servicio de Autenticación (Frontend)
 *
 * Encapsula todas las llamadas HTTP al endpoint /auth de la API.
 * Los stores y componentes importan desde aquí — nunca llaman a apiClient directamente.
 */

import apiClient from './api'
import type {
  AuthTokens,
  LoginPayload,
  RegisterPayload,
  User,
} from '@/types'

interface AuthResponse {
  user: User
  tokens: AuthTokens
}

// ─── POST /auth/register ──────────────────────────────────────
export const register = async (payload: RegisterPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<{ success: boolean; data: AuthResponse }>(
    '/auth/register',
    payload
  )
  return data.data
}

// ─── POST /auth/login ─────────────────────────────────────────
export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<{ success: boolean; data: AuthResponse }>(
    '/auth/login',
    payload
  )
  return data.data
}

// ─── POST /auth/logout ────────────────────────────────────────
export const logout = async (): Promise<void> => {
  await apiClient.post('/auth/logout')
}

// ─── GET /auth/me ─────────────────────────────────────────────
export const getMe = async (): Promise<User> => {
  const { data } = await apiClient.get<{ success: boolean; data: User }>('/auth/me')
  return data.data
}

// ─── POST /auth/refresh ───────────────────────────────────────
export const refreshToken = async (refreshToken: string): Promise<AuthTokens> => {
  const { data } = await apiClient.post<{ success: boolean; data: AuthTokens }>(
    '/auth/refresh',
    { refreshToken }
  )
  return data.data
}

// ─── POST /auth/change-password ────────────────────────────────
export const changePassword = async (payload: {
  currentPassword: string
  newPassword: string
}): Promise<void> => {
  await apiClient.post('/auth/change-password', payload)
}
