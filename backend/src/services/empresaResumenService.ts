/**
 * CargaYa — Servicio de Resumen Empresa
 *
 * Agrega KPIs reales para la tarjeta de indicadores del dashboard
 * de empresa (reemplaza los valores estáticos "Disponible en Sprint N").
 */

import * as CargaModel from '../models/Carga'
import * as PostulacionModel from '../models/Postulacion'
import * as ViajeModel from '../models/Viaje'

export interface EmpresaResumen {
  cargas_totales:          number
  cargas_activas:          number
  postulaciones_pendientes: number
  viajes_completados:      number
  gasto_total:             number
}

export const getResumenEmpresa = async (empresaId: string): Promise<EmpresaResumen> => {
  const [cargasResult, cargasActivas, postulacionesPendientes, viajeStats] = await Promise.all([
    CargaModel.findAllByEmpresa(empresaId, { limit: 1 }),
    CargaModel.countByEmpresaAndEstado(empresaId, 'activa'),
    PostulacionModel.countPendientesByEmpresa(empresaId),
    ViajeModel.getStatsByEmpresa(empresaId),
  ])

  return {
    cargas_totales:           cargasResult.total,
    cargas_activas:           cargasActivas,
    postulaciones_pendientes: postulacionesPendientes,
    viajes_completados:       viajeStats.completados,
    gasto_total:              viajeStats.gastoTotal,
  }
}
