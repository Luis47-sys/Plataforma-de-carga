/**
 * CargaYa — Servicio de Calificaciones (Frontend)
 */

import apiClient from './api'

export interface Calificacion {
  id:               string
  viaje_id:         string
  empresa_id:       string
  transportista_id: string
  puntuacion:       number
  comentario:       string | null
  created_at:       string
}

export interface CalificacionConDetalle extends Calificacion {
  empresa_nombre: string
  origen:         string
  destino:        string
}

export interface ResumenCalificacion {
  promedio: number
  total:    number
  items:    CalificacionConDetalle[]
}

export const crearCalificacion = async (
  viajeId: string,
  puntuacion: number,
  comentario?: string
): Promise<Calificacion> => {
  const { data } = await apiClient.post<{ success: boolean; data: Calificacion }>('/calificaciones', {
    viaje_id: viajeId,
    puntuacion,
    comentario,
  })
  return data.data
}

export const getResumenTransportista = async (transportistaId: string): Promise<ResumenCalificacion> => {
  const { data } = await apiClient.get<{ success: boolean; data: ResumenCalificacion }>(
    `/calificaciones/transportista/${transportistaId}`
  )
  return data.data
}

export const getByViaje = async (viajeId: string): Promise<Calificacion | null> => {
  const { data } = await apiClient.get<{ success: boolean; data: Calificacion | null }>(
    `/calificaciones/viaje/${viajeId}`
  )
  return data.data
}
