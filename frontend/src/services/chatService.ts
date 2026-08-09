/**
 * CargaYa — Servicio de Chat (Frontend)
 */

import apiClient from './api'
import type { ConversacionConDetalles, Mensaje, MensajeTipo } from '@/types'

interface ApiConversacionesResponse {
  success: boolean
  data: ConversacionConDetalles[]
  total: number
}

interface ApiMensajesResponse {
  success: boolean
  data: {
    conversacion: ConversacionConDetalles
    mensajes: Mensaje[]
  }
}

interface ApiSingleMensajeResponse {
  success: boolean
  data: Mensaje
}

interface ApiUnreadResponse {
  success: boolean
  data: { unread: number }
}

export const getConversaciones = async (): Promise<ConversacionConDetalles[]> => {
  const { data } = await apiClient.get<ApiConversacionesResponse>('/chat/conversaciones')
  return data.data
}

// La empresa inicia (o reabre) una conversación con un transportista sobre una carga.
export const crearConversacion = async (cargaId: string, transportistaId: string): Promise<ConversacionConDetalles> => {
  const { data } = await apiClient.post<{ success: boolean; data: ConversacionConDetalles }>(
    '/chat/conversaciones',
    { carga_id: cargaId, transportista_id: transportistaId }
  )
  return data.data
}

export const getConversacionDetail = async (id: string): Promise<ConversacionConDetalles> => {
  const { data } = await apiClient.get<{ success: boolean; data: ConversacionConDetalles }>(`/chat/conversaciones/${id}`)
  return data.data
}

export const getMensajes = async (conversacionId: string) => {
  const { data } = await apiClient.get<ApiMensajesResponse>(`/chat/conversaciones/${conversacionId}/mensajes`)
  return data.data
}

export const sendMensaje = async (
  conversacionId: string,
  content: string,
  tipo: MensajeTipo = 'texto'
): Promise<Mensaje> => {
  const { data } = await apiClient.post<ApiSingleMensajeResponse>(`/chat/conversaciones/${conversacionId}/mensajes`, {
    content,
    tipo,
  })
  return data.data
}

export const markAsRead = async (conversacionId: string): Promise<void> => {
  await apiClient.patch(`/chat/conversaciones/${conversacionId}/lectura`)
}

export const getUnreadCount = async (): Promise<number> => {
  const { data } = await apiClient.get<ApiUnreadResponse>('/chat/unread-count')
  return data.data.unread
}
