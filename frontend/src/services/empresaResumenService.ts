/**
 * CargaYa — Servicio de Resumen Empresa (Frontend)
 */

import apiClient from './api'

export interface EmpresaResumen {
  cargas_totales:           number
  cargas_activas:           number
  postulaciones_pendientes: number
  viajes_completados:       number
  gasto_total:              number
}

interface ApiResumenResponse {
  success: boolean
  data: EmpresaResumen
}

export const getResumenEmpresa = async (): Promise<EmpresaResumen> => {
  const { data } = await apiClient.get<ApiResumenResponse>('/dashboard/empresa')
  return data.data
}
