/**
 * CargaYa — Servicio de Postulaciones
 */

import { createHttpError } from '../middleware/errorHandler'
import * as PostulacionModel from '../models/Postulacion'
import { findById as findCargaById } from '../models/Carga'

export const postular = async (cargaId: string, transportistaId: string) => {
  const carga = await findCargaById(cargaId)
  if (!carga) {
    throw createHttpError(404, 'La carga no existe.')
  }
  if (carga.estado !== 'activa') {
    throw createHttpError(400, 'Solo se puede postular a cargas en estado activa.')
  }

  try {
    return await PostulacionModel.createPostulacion(cargaId, transportistaId)
  } catch (err: any) {
    if (err.code === '23505') { // Unique constraint violation
      throw createHttpError(409, 'Ya has postulado a esta carga anteriormente.')
    }
    throw err
  }
}

export const cancelarPostulacion = async (cargaId: string, transportistaId: string) => {
  const deleted = await PostulacionModel.deletePostulacion(cargaId, transportistaId)
  if (!deleted) {
    throw createHttpError(400, 'No se pudo cancelar la postulación. Es posible que ya haya sido aceptada, rechazada, o nunca existió.')
  }
}

export const obtenerPostulacionesPorCarga = async (cargaId: string, empresaId: string) => {
  return await PostulacionModel.findByCarga(cargaId, empresaId)
}

export const obtenerMisPostulaciones = async (transportistaId: string) => {
  return await PostulacionModel.findByTransportista(transportistaId)
}

export const seleccionarTransportista = async (postulacionId: string, empresaId: string) => {
  const success = await PostulacionModel.acceptPostulacion(postulacionId, empresaId)
  if (!success) {
    throw createHttpError(400, 'No se pudo aceptar la postulación. Verifica que la carga y la postulación estén activas/pendientes.')
  }
}
