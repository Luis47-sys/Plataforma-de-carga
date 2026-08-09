/**
 * CargaYa — Servicio de Chat (Business Logic)
 */

import * as ChatModel from '../models/Chat'
import { findByIdAndEmpresa } from '../models/Carga'
import type { ConversacionConDetalles, Mensaje, MensajeTipo } from '../models/Chat'

/**
 * La empresa inicia (o reabre) una conversación con un transportista a
 * propósito de una de sus cargas, sin necesidad de esperar una postulación.
 */
export const iniciarConversacion = async (
  empresaId: string,
  cargaId: string,
  transportistaId: string
): Promise<ConversacionConDetalles> => {
  const carga = await findByIdAndEmpresa(cargaId, empresaId)
  if (!carga) throw new Error('La carga no existe o no te pertenece.')
  if (['cancelada', 'completada'].includes(carga.estado)) {
    throw new Error(`No se puede iniciar una conversación sobre una carga "${carga.estado}".`)
  }

  const conversacion = await ChatModel.findOrCreateConversacion(cargaId, null, empresaId, transportistaId)

  // Cada carga tiene una única conversación asociada. Si ya existía una con
  // otro transportista (p. ej. la carga ya fue asignada), no la reasignamos
  // en silencio — avisamos para que la empresa elija otra carga.
  if (conversacion.transportista_id !== transportistaId) {
    throw new Error('Esta carga ya tiene una conversación activa con otro transportista. Elige otra carga para contactar a este transportista.')
  }

  const detalle = await ChatModel.findConversacionById(conversacion.id, empresaId)
  if (!detalle) throw new Error('Error al iniciar la conversación.')
  return detalle
}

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
