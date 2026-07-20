/**
 * CargaYa — Servicio Dashboard Ejecutivo (Frontend)
 */

import apiClient from './api'
import type { DashboardEjecutivoData, PeriodoFiltro } from '@/types'

interface ApiDashboardEjecutivoResponse {
  success: boolean
  data: DashboardEjecutivoData
}

export const getDashboardEjecutivo = async (
  periodo: PeriodoFiltro = 'todos'
): Promise<DashboardEjecutivoData> => {
  const { data } = await apiClient.get<ApiDashboardEjecutivoResponse>('/dashboard/ejecutivo', {
    params: { periodo },
  })
  return data.data
}
