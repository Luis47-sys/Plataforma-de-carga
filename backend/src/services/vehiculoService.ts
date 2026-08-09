/**
 * CargaYa — Servicio de Vehículos
 */
import { createHttpError } from '../middleware/errorHandler'
import * as VehiculoModel from '../models/Vehiculo'
import type { Vehiculo, CreateVehiculoInput, UpdateVehiculoInput } from '../models/Vehiculo'

const CURRENT_YEAR = new Date().getFullYear()

export const getVehiculosByTransportista = (id: string) =>
  VehiculoModel.findAllByTransportista(id)

export const getVehiculoById = async (id: string, transportistaId: string): Promise<Vehiculo> => {
  const v = await VehiculoModel.findByIdAndTransportista(id, transportistaId)
  if (!v) throw createHttpError(404, 'Vehículo no encontrado.')
  return v
}

export const createVehiculo = async (
  transportistaId: string,
  input: Omit<CreateVehiculoInput, 'transportista_id'>
): Promise<Vehiculo> => {
  if (input.anio < 1990 || input.anio > CURRENT_YEAR + 1) {
    throw createHttpError(400, `El año del vehículo debe estar entre 1990 y ${CURRENT_YEAR + 1}.`)
  }
  try {
    return await VehiculoModel.createVehiculo({ ...input, transportista_id: transportistaId })
  } catch (err) {
    // 23505 = unique_violation (Postgres). La placa ya está registrada por otro vehículo.
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === '23505') {
      throw createHttpError(409, `La placa "${input.placa.toUpperCase()}" ya está registrada en la plataforma.`)
    }
    throw err
  }
}

export const updateVehiculo = async (
  id: string,
  transportistaId: string,
  input: UpdateVehiculoInput
): Promise<Vehiculo> => {
  const existing = await VehiculoModel.findByIdAndTransportista(id, transportistaId)
  if (!existing) throw createHttpError(404, 'Vehículo no encontrado.')

  if (input.anio !== undefined && (input.anio < 1990 || input.anio > CURRENT_YEAR + 1)) {
    throw createHttpError(400, `El año del vehículo debe estar entre 1990 y ${CURRENT_YEAR + 1}.`)
  }

  const updated = await VehiculoModel.updateVehiculo(id, transportistaId, input)
  if (!updated) throw createHttpError(500, 'Error al actualizar el vehículo.')
  return updated
}

export const deleteVehiculo = async (id: string, transportistaId: string): Promise<void> => {
  const existing = await VehiculoModel.findByIdAndTransportista(id, transportistaId)
  if (!existing) throw createHttpError(404, 'Vehículo no encontrado.')
  const deleted = await VehiculoModel.deleteVehiculo(id, transportistaId)
  if (!deleted) throw createHttpError(500, 'Error al eliminar el vehículo.')
}
