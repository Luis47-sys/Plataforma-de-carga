/**
 * CargaYa — Controlador de Calificaciones
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as calificacionService from '../services/calificacionService'
import { ok, created } from '../utils/responseFormatter'

// ─── POST /calificaciones ──────────────────────────────────────
export const create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id
  const { viaje_id, puntuacion, comentario } = req.body as {
    viaje_id: string
    puntuacion: number
    comentario?: string
  }

  const calificacion = await calificacionService.crearCalificacion(empresaId, viaje_id, puntuacion, comentario)
  created(res, calificacion, 'Calificación registrada exitosamente.')
}

// ─── GET /calificaciones/transportista/:id ─────────────────────
export const listByTransportista = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params as { id: string }

  const [resumen, items] = await Promise.all([
    calificacionService.getResumenTransportista(id),
    calificacionService.listByTransportista(id),
  ])

  ok(res, { ...resumen, items })
}

// ─── GET /calificaciones/viaje/:viajeId ────────────────────────
export const getByViaje = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { viajeId } = req.params as { viajeId: string }
  const calificacion = await calificacionService.getByViaje(viajeId)
  ok(res, calificacion)
}
