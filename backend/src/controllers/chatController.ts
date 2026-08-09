/**
 * CargaYa — Controlador del Módulo Chat (Mensajería Privada)
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as chatService from '../services/chatService'
import type { MensajeTipo } from '../models/Chat'

/**
 * POST /api/v1/chat/conversaciones
 * La empresa inicia una conversación con un transportista sobre una de sus cargas.
 */
export const crearConversacion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id
  const { carga_id, transportista_id } = req.body as { carga_id: string; transportista_id: string }

  try {
    const conversacion = await chatService.iniciarConversacion(empresaId, carga_id, transportista_id)
    res.status(201).json({
      success: true,
      data: conversacion,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al iniciar la conversación',
    })
  }
}

/**
 * GET /api/v1/chat/conversaciones
 * Obtiene la lista de conversaciones activas del usuario autenticado.
 */
export const getMisConversaciones = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user!.id
  const role   = req.user!.role

  const conversaciones = await chatService.getMisConversaciones(userId, role)
  
  res.status(200).json({
    success: true,
    data: conversaciones,
    total: conversaciones.length,
  })
}

/**
 * GET /api/v1/chat/conversaciones/:id
 * Consulta los detalles de una conversación.
 */
export const getConversacionDetail = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const userId = req.user!.id

  try {
    const conv = await chatService.getConversacionById(id!, userId)
    res.status(200).json({
      success: true,
      data: conv,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al consultar conversación',
    })
  }
}

/**
 * GET /api/v1/chat/conversaciones/:id/mensajes
 * Obtiene el historial de mensajes de la conversación y marca los no leídos como leídos.
 */
export const getMensajes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const userId = req.user!.id

  try {
    const { conversacion, mensajes } = await chatService.getMensajes(id!, userId)
    res.status(200).json({
      success: true,
      data: {
        conversacion,
        mensajes,
      },
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al obtener mensajes',
    })
  }
}

/**
 * POST /api/v1/chat/conversaciones/:id/mensajes
 * Envía un nuevo mensaje en la conversación.
 */
export const sendMensaje = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const senderId = req.user!.id
  const { content, tipo } = req.body as { content: string; tipo?: MensajeTipo }

  try {
    const mensaje = await chatService.sendMensaje(id!, senderId, content, tipo ?? 'texto')
    res.status(201).json({
      success: true,
      data: mensaje,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al enviar mensaje',
    })
  }
}

/**
 * PATCH /api/v1/chat/conversaciones/:id/lectura
 * Marca los mensajes como leídos.
 */
export const markAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const userId = req.user!.id

  try {
    const updatedCount = await chatService.markAsRead(id!, userId)
    res.status(200).json({
      success: true,
      message: `${updatedCount} mensajes marcados como leídos`,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al marcar como leído',
    })
  }
}

/**
 * GET /api/v1/chat/unread-count
 * Obtiene la cantidad total global de mensajes no leídos.
 */
export const getUnreadCount = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user!.id
  const unreadTotal = await chatService.countUnreadTotal(userId)

  res.status(200).json({
    success: true,
    data: { unread: unreadTotal },
  })
}
