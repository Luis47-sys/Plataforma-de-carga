/**
 * CargaYa — Servicio de Notificaciones (Frontend)
 */

import apiClient from './api'
import type { NotificacionItem } from '@/types'

interface ApiNotificacionesResponse {
  success: boolean
  data: { items: NotificacionItem[]; unreadCount: number }
}

export const getNotificaciones = async (): Promise<{ items: NotificacionItem[]; unreadCount: number }> => {
  const { data } = await apiClient.get<ApiNotificacionesResponse>('/notificaciones')
  return data.data
}
