/**
 * CargaYa — Servicio de Postulaciones
 */

import { createHttpError } from '../middleware/errorHandler'
import * as PostulacionModel from '../models/Postulacion'
import { findById as findCargaById } from '../models/Carga'
import { getTransportistaDescansoInfo } from '../models/User'

export const postular = async (cargaId: string, transportistaId: string) => {
  // REGLA DE NEGOCIO: Impedir postulación si el transportista se encuentra en descanso obligatorio
  const descansoInfo = await getTransportistaDescansoInfo(transportistaId)
  if (descansoInfo.is_descansando) {
    throw createHttpError(
      400,
      `No puedes postular a cargas mientras te encuentres en período de descanso obligatorio. Disponible en: ${descansoInfo.horas_restantes_formatted}.`
    )
  }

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
    throw createHttpError(400, 'No se pudo cancelar la postulación. Es posible que ya haya sido accepted, rechazada, o nunca existió.')
  }
}

export const obtenerPostulacionesPorCarga = async (cargaId: string, empresaId: string) => {
  return await PostulacionModel.findByCarga(cargaId, empresaId)
}

export const obtenerMisPostulaciones = async (transportistaId: string) => {
  return await PostulacionModel.findByTransportista(transportistaId)
}

export const seleccionarTransportista = async (postulacionId: string, empresaId: string) => {
  // REGLA DE NEGOCIO: Impedir que la empresa seleccione a un transportista que está en descanso obligatorio
  const postulacion = await PostulacionModel.findById(postulacionId)
  if (postulacion) {
    const descansoInfo = await getTransportistaDescansoInfo(postulacion.transportista_id)
    if (descansoInfo.is_descansando) {
      throw createHttpError(
        400,
        `El transportista seleccionado se encuentra en su período de descanso obligatorio (${descansoInfo.horas_restantes_formatted} restantes) y no puede recibir nuevas asignaciones.`
      )
    }
  }

  const success = await PostulacionModel.acceptPostulacion(postulacionId, empresaId)
  if (!success) {
    throw createHttpError(400, 'No se pudo aceptar la postulación. Verifica que la carga y la postulación estén activas/pendientes.')
  }
}

