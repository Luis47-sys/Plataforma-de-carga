/**
 * CargaYa — Servicio de Viajes (Frontend)
 */

import apiClient from './api'
import type { ViajeConDetalles, ViajeEstado } from '@/types'

interface ApiViajesResponse {
  success: boolean
  data: ViajeConDetalles[]
  total: number
}

interface ApiSingleViajeResponse {
  success: boolean
  data: ViajeConDetalles
  message?: string
}

export const getMisViajes = async (isHistory = false): Promise<ViajeConDetalles[]> => {
  const { data } = await apiClient.get<ApiViajesResponse>('/viajes', {
    params: { historial: isHistory ? 'true' : 'false' },
  })
  return data.data
}

export const getViajeById = async (id: string): Promise<ViajeConDetalles> => {
  const { data } = await apiClient.get<ApiSingleViajeResponse>(`/viajes/${id}`)
  return data.data
}

export const updateEstado = async (id: string, estado: ViajeEstado): Promise<ViajeConDetalles> => {
  const { data } = await apiClient.patch<ApiSingleViajeResponse>(`/viajes/${id}/estado`, { estado })
  return data.data
}

export const updateUbicacion = async (id: string, lat: number, lng: number): Promise<void> => {
  await apiClient.patch(`/viajes/${id}/ubicacion`, { lat, lng })
}
