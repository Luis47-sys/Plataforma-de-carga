/**
 * CargaYa — Servicio de Calificaciones
 */

import { createHttpError } from '../middleware/errorHandler'
import * as CalificacionModel from '../models/Calificacion'
import * as ViajeModel from '../models/Viaje'
import type { Calificacion, CalificacionConDetalle, ResumenCalificacion } from '../models/Calificacion'

export const crearCalificacion = async (
  empresaId: string,
  viajeId: string,
  puntuacion: number,
  comentario?: string
): Promise<Calificacion> => {
  const viaje = await ViajeModel.findById(viajeId)
  if (!viaje) throw createHttpError(404, 'Viaje no encontrado.')
  if (viaje.empresa_id !== empresaId) throw createHttpError(403, 'No tienes permiso para calificar este viaje.')
  if (viaje.estado !== 'completada') throw createHttpError(422, 'Solo puedes calificar viajes completados.')

  const existing = await CalificacionModel.findByViaje(viajeId)
  if (existing) throw createHttpError(409, 'Ya calificaste este viaje.')

  try {
    return await CalificacionModel.create(viajeId, empresaId, viaje.transportista_id, puntuacion, comentario)
  } catch (err) {
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === '23505') {
      throw createHttpError(409, 'Ya calificaste este viaje.')
    }
    throw err
  }
}

export const getResumenTransportista = async (transportistaId: string): Promise<ResumenCalificacion> =>
  CalificacionModel.getResumenByTransportista(transportistaId)

export const listByTransportista = async (transportistaId: string): Promise<CalificacionConDetalle[]> =>
  CalificacionModel.findByTransportista(transportistaId)

export const getByViaje = async (viajeId: string) =>
  CalificacionModel.findByViaje(viajeId)
