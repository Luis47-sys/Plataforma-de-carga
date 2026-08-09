/**
 * CargaYa — Servicio de Rutas de Retorno
 */
import { createHttpError } from '../middleware/errorHandler'
import * as RutaModel from '../models/RutaRetorno'
import type { RutaRetorno, CreateRutaInput, UpdateRutaInput, RutaFilters, PaginatedRutas } from '../models/RutaRetorno'

const LOCKED: RutaModel.RutaEstado[] = ['completado', 'cancelado']

// Margen de 1 día: el navegador del usuario y el servidor pueden estar en
// husos horarios distintos, por lo que "hoy" puede diferir hasta 24h.
const today = () => {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 1); return d
}

export const getRutasByTransportista = (id: string, filters: RutaFilters): Promise<PaginatedRutas> =>
  RutaModel.findAllByTransportista(id, filters)

export const getRutaById = async (id: string, transportistaId: string): Promise<RutaRetorno> => {
  const r = await RutaModel.findByIdAndTransportista(id, transportistaId)
  if (!r) throw createHttpError(404, 'Ruta no encontrada.')
  return r
}

export const createRuta = async (
  transportistaId: string,
  input: Omit<CreateRutaInput, 'transportista_id'>
): Promise<RutaRetorno> => {
  const fecha = new Date(input.fecha_salida)
  if (fecha < today()) throw createHttpError(400, 'La fecha de salida no puede ser en el pasado.')

  if (input.fecha_llegada_est) {
    const llegada = new Date(input.fecha_llegada_est)
    if (llegada < fecha) throw createHttpError(400, 'La fecha de llegada no puede ser anterior a la de salida.')
  }
  return RutaModel.createRuta({ ...input, transportista_id: transportistaId })
}

export const updateRuta = async (
  id: string,
  transportistaId: string,
  input: UpdateRutaInput
): Promise<RutaRetorno> => {
  const existing = await RutaModel.findByIdAndTransportista(id, transportistaId)
  if (!existing) throw createHttpError(404, 'Ruta no encontrada.')
  if (LOCKED.includes(existing.estado)) {
    throw createHttpError(422, `No se puede editar una ruta en estado "${existing.estado}".`)
  }
  if (input.fecha_salida) {
    const fs = new Date(input.fecha_salida)
    if (fs < today()) throw createHttpError(400, 'La fecha de salida no puede ser en el pasado.')
  }
  const updated = await RutaModel.updateRuta(id, transportistaId, input)
  if (!updated) throw createHttpError(500, 'Error al actualizar la ruta.')
  return updated
}

export const deleteRuta = async (id: string, transportistaId: string): Promise<RutaRetorno> => {
  const existing = await RutaModel.findByIdAndTransportista(id, transportistaId)
  if (!existing) throw createHttpError(404, 'Ruta no encontrada.')
  if (LOCKED.includes(existing.estado)) {
    throw createHttpError(422, `La ruta ya está "${existing.estado}" y no puede cancelarse.`)
  }
  const cancelled = await RutaModel.softDeleteRuta(id, transportistaId)
  if (!cancelled) throw createHttpError(500, 'Error al cancelar la ruta.')
  return cancelled
}
