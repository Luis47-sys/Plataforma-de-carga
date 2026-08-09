/**
 * CargaYa — Controlador Dashboard Ejecutivo
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as dashboardService from '../services/dashboardService'
import * as empresaResumenService from '../services/empresaResumenService'
import * as transportistaResumenService from '../services/transportistaResumenService'
import type { PeriodoFiltro } from '../models/Dashboard'

export const getDashboardEjecutivo = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { periodo } = req.query as { periodo?: PeriodoFiltro }

  const validPeriodos: PeriodoFiltro[] = ['hoy', '7d', '30d', 'mes', 'anio', 'todos']
  const selectedPeriodo: PeriodoFiltro = validPeriodos.includes(periodo as PeriodoFiltro)
    ? (periodo as PeriodoFiltro)
    : 'todos'

  const data = await dashboardService.getDashboardEjecutivoData(selectedPeriodo)

  res.status(200).json({
    success: true,
    data,
  })
}

// ─── GET /dashboard/empresa ─────────────────────────────────────
export const getResumenEmpresa = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const data = await empresaResumenService.getResumenEmpresa(req.user!.id)

  res.status(200).json({
    success: true,
    data,
  })
}

// ─── GET /dashboard/transportista ────────────────────────────────
export const getResumenTransportista = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const data = await transportistaResumenService.getResumenTransportista(req.user!.id)

  res.status(200).json({
    success: true,
    data,
  })
}
