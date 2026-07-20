/**
 * CargaYa — Servicio Dashboard Ejecutivo
 */

import * as DashboardModel from '../models/Dashboard'
import type { DashboardEjecutivoData, PeriodoFiltro } from '../models/Dashboard'

export const getDashboardEjecutivoData = async (
  periodo: PeriodoFiltro = 'todos'
): Promise<DashboardEjecutivoData> => {
  const [kpis, resumenOperativo, series, rankings] = await Promise.all([
    DashboardModel.getKpis(periodo),
    DashboardModel.getResumenOperativo(),
    DashboardModel.getSeriesEstadisticas(periodo),
    DashboardModel.getRankings(),
  ])

  return {
    periodo,
    kpis,
    resumen_operativo: resumenOperativo,
    ...series,
    ...rankings,
  }
}
