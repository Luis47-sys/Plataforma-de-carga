/**
 * CargaYa — Servicio de Viajes (Business Logic)
 */

import * as ViajeModel from '../models/Viaje'
import type { ViajeConDetalles, ViajeEstado } from '../models/Viaje'
import { setTransportistaDescanso } from '../models/User'


export const listMisViajesTransportista = async (
  transportistaId: string,
  isHistory = false
): Promise<ViajeConDetalles[]> => {
  return ViajeModel.findByTransportista(transportistaId, isHistory)
}

export const listMisViajesEmpresa = async (
  empresaId: string,
  isHistory = false
): Promise<ViajeConDetalles[]> => {
  return ViajeModel.findByEmpresa(empresaId, isHistory)
}

export const getViajeById = async (
  id: string,
  userId: string,
  userRole: 'empresa' | 'transportista' | 'admin'
): Promise<ViajeConDetalles> => {
  const viaje = await ViajeModel.findById(id)
  if (!viaje) {
    throw new Error('Viaje no encontrado.')
  }

  // Verificar pertenencia (solo el transportista asignado, la empresa dueña o un admin pueden acceder)
  if (userRole === 'transportista' && viaje.transportista_id !== userId) {
    throw new Error('No tienes permiso para consultar este viaje.')
  }
  if (userRole === 'empresa' && viaje.empresa_id !== userId) {
    throw new Error('No tienes permiso para consultar este viaje.')
  }

  return viaje
}

export const updateViajeEstado = async (
  viajeId: string,
  transportistaId: string,
  nuevoEstado: ViajeEstado
): Promise<ViajeConDetalles> => {
  const actual = await ViajeModel.findById(viajeId)
  if (!actual) {
    throw new Error('Viaje no encontrado.')
  }

  // Regla 3: Solo el transportista asignado puede actualizar el estado
  if (actual.transportista_id !== transportistaId) {
    throw new Error('Solo el transportista asignado puede actualizar el estado del viaje.')
  }

  // Regla de transición de estados secuencial
  const validTransitions: Record<ViajeEstado, ViajeEstado[]> = {
    asignada:    ['en_transito', 'cancelada'],
    en_transito: ['completada',  'cancelada'],
    completada:  [],
    cancelada:   [],
  }

  const allowed = validTransitions[actual.estado] ?? []
  if (!allowed.includes(nuevoEstado)) {
    throw new Error(
      `Transición de estado no válida. No se puede pasar de "${actual.estado}" a "${nuevoEstado}".`
    )
  }

  const updated = await ViajeModel.updateEstado(viajeId, transportistaId, nuevoEstado)

  if (!updated) {
    throw new Error('Error al actualizar el estado del viaje.')
  }

  // REGLA DE NEGOCIO: Iniciar automáticamente el período de descanso obligatorio (8 horas) al completar viaje
  if (nuevoEstado === 'completada') {
    await setTransportistaDescanso(transportistaId, 8)
  }

  return updated
}


export const updateViajeUbicacion = async (
  viajeId: string,
  transportistaId: string,
  lat: number,
  lng: number
): Promise<boolean> => {
  const actual = await ViajeModel.findById(viajeId)
  if (!actual || actual.transportista_id !== transportistaId) {
    throw new Error('No tienes permiso para actualizar la ubicación de este viaje.')
  }

  return ViajeModel.updateUbicacion(viajeId, transportistaId, lat, lng)
}
