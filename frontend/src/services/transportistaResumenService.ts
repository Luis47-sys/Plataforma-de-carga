/**
 * CargaYa — Servicio de Resumen Transportista (Frontend)
 */

import apiClient from './api'

export interface TransportistaResumen {
  viajes_en_curso:    number
  viajes_completados: number
  ganancias_totales:  number
}

interface ApiResumenResponse {
  success: boolean
  data: TransportistaResumen
}

export const getResumenTransportista = async (): Promise<TransportistaResumen> => {
  const { data } = await apiClient.get<ApiResumenResponse>('/dashboard/transportista')
  return data.data
}
