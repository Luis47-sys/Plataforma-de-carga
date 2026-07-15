/**
 * CargaYa — Servicio de Postulaciones (Frontend)
 *
 * Encapsula todas las llamadas HTTP al endpoint /postulaciones.
 */

import apiClient from './api'
import type { Postulacion, PostulacionConTransportista, PostulacionConCarga } from '@/types'

interface ApiItemResponse<T> {
  success: boolean
  data: T
  message?: string
}

interface ApiListResponse<T> {
  success: boolean
  data: T[]
}

export const postular = async (cargaId: string): Promise<Postulacion> => {
  const { data } = await apiClient.post<ApiItemResponse<Postulacion>>('/postulaciones', { carga_id: cargaId })
  return data.data
}

export const cancelarPostulacion = async (cargaId: string): Promise<void> => {
  await apiClient.delete(`/postulaciones/${cargaId}`)
}

export const getMisPostulaciones = async (): Promise<PostulacionConCarga[]> => {
  const { data } = await apiClient.get<ApiListResponse<PostulacionConCarga>>('/postulaciones/mis-postulaciones')
  return data.data
}

export const getPostulacionesPorCarga = async (cargaId: string): Promise<PostulacionConTransportista[]> => {
  const { data } = await apiClient.get<ApiListResponse<PostulacionConTransportista>>(`/postulaciones/carga/${cargaId}`)
  return data.data
}

export const aceptarPostulacion = async (postulacionId: string): Promise<void> => {
  await apiClient.post(`/postulaciones/${postulacionId}/aceptar`)
}
