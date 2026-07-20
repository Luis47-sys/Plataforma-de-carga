/**
 * CargaYa — Controlador del Módulo Viajes
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as viajeService from '../services/viajeService'
import type { ViajeEstado } from '../models/Viaje'

/**
 * GET /api/v1/viajes
 * Lista viajes del usuario autenticado (activos o historial según query string ?historial=true).
 */
export const getMisViajes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user!.id
  const role   = req.user!.role
  const isHistory = req.query['historial'] === 'true'

  let data
  if (role === 'transportista') {
    data = await viajeService.listMisViajesTransportista(userId, isHistory)
  } else if (role === 'empresa') {
    data = await viajeService.listMisViajesEmpresa(userId, isHistory)
  } else {
    res.status(403).json({ success: false, error: 'Rol no autorizado' })
    return
  }

  res.status(200).json({
    success: true,
    data,
    total: data.length,
  })
}

/**
 * GET /api/v1/viajes/:id
 * Consulta los detalles de un viaje específico.
 */
export const getViajeById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const userId = req.user!.id
  const role   = req.user!.role as 'empresa' | 'transportista' | 'admin'

  try {
    const viaje = await viajeService.getViajeById(id!, userId, role)
    res.status(200).json({
      success: true,
      data: viaje,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al consultar viaje',
    })
  }
}

/**
 * PATCH /api/v1/viajes/:id/estado
 * Actualiza el estado del viaje (Solo Transportista Asignado).
 */
export const updateEstado = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const transportistaId = req.user!.id
  const { estado } = req.body as { estado: ViajeEstado }

  try {
    const updated = await viajeService.updateViajeEstado(id!, transportistaId, estado)
    res.status(200).json({
      success: true,
      message: `El estado del viaje ha sido actualizado a "${nuevoEstadoNombre(estado)}".`,
      data: updated,
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al actualizar estado del viaje',
    })
  }
}

/**
 * PATCH /api/v1/viajes/:id/ubicacion
 * Actualiza coordenadas GPS del viaje.
 */
export const updateUbicacion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params
  const transportistaId = req.user!.id
  const { lat, lng } = req.body as { lat: number; lng: number }

  try {
    await viajeService.updateViajeUbicacion(id!, transportistaId, lat, lng)
    res.status(200).json({
      success: true,
      message: 'Ubicación de viaje actualizada correctamente',
    })
  } catch (e) {
    res.status(400).json({
      success: false,
      error: e instanceof Error ? e.message : 'Error al actualizar ubicación',
    })
  }
}

const nuevoEstadoNombre = (e: ViajeEstado): string => {
  switch (e) {
    case 'asignada':    return 'Asignada'
    case 'en_transito': return 'En tránsito'
    case 'completada':  return 'Completada'
    case 'cancelada':   return 'Cancelada'
  }
}
