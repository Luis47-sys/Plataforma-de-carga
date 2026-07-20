/**
 * CargaYa — Servicio de Chat (Business Logic)
 */

import * as ChatModel from '../models/Chat'
import type { ConversacionConDetalles, Mensaje, MensajeTipo } from '../models/Chat'

export const getMisConversaciones = async (
  userId: string,
  role: 'empresa' | 'transportista' | 'admin'
): Promise<ConversacionConDetalles[]> => {
  return ChatModel.findConversacionesByUser(userId, role)
}

export const getConversacionById = async (
  conversacionId: string,
  userId: string
): Promise<ConversacionConDetalles> => {
  const conv = await ChatModel.findConversacionById(conversacionId, userId)
  if (!conv) {
    throw new Error('Conversación no encontrada.')
  }
  if (conv.empresa_id !== userId && conv.transportista_id !== userId) {
    throw new Error('No tienes permiso para acceder a esta conversación.')
  }
  return conv
}

export const getMensajes = async (
  conversacionId: string,
  userId: string
): Promise<{ conversacion: ConversacionConDetalles; mensajes: Mensaje[] }> => {
  const conv = await getConversacionById(conversacionId, userId)
  
  // Marcar como leídos los mensajes que no fueron enviados por el usuario actual
  await ChatModel.marcarMensajesComoLeidos(conversacionId, userId)

  const mensajes = await ChatModel.getMensajesByConversacion(conversacionId)
  
  // Actualizar unread_count a 0 para el objeto retornado
  conv.unread_count = 0

  return { conversacion: conv, mensajes }
}

export const sendMensaje = async (
  conversacionId: string,
  senderId: string,
  content: string,
  tipo: MensajeTipo = 'texto'
): Promise<Mensaje> => {
  const conv = await ChatModel.findConversacionById(conversacionId, senderId)
  if (!conv) {
    throw new Error('Conversación no encontrada.')
  }

  // REGLA 2: Solo la empresa y el transportista asignado pueden participar
  if (conv.empresa_id !== senderId && conv.transportista_id !== senderId) {
    throw new Error('No tienes permiso para enviar mensajes en esta conversación.')
  }

  // REGLA 5: Modo Solo Lectura al finalizar o cancelar el viaje
  const isFinished = 
    conv.viaje_estado === 'completada' || 
    conv.viaje_estado === 'cancelada'  ||
    conv.carga_estado === 'completada'  ||
    conv.carga_estado === 'cancelada'

  if (isFinished) {
    throw new Error('El viaje ha finalizado o fue cancelado. La conversación se encuentra en modo solo lectura.')
  }

  if (!content || !content.trim()) {
    throw new Error('El mensaje no puede estar vacío.')
  }

  return ChatModel.createMensaje(conversacionId, senderId, content.trim(), tipo)
}

export const markAsRead = async (conversacionId: string, userId: string): Promise<number> => {
  return ChatModel.marcarMensajesComoLeidos(conversacionId, userId)
}

export const countUnreadTotal = async (userId: string): Promise<number> => {
  return ChatModel.countUnreadMensajes(userId)
}
