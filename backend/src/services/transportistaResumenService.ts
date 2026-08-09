/**
 * CargaYa — Servicio de Resumen Transportista
 *
 * Agrega KPIs reales para la tarjeta de indicadores del dashboard de
 * transportista (reemplaza los valores estáticos "Disponible en Sprint N").
 */

import * as ViajeModel from '../models/Viaje'

export interface TransportistaResumen {
  viajes_en_curso:    number
  viajes_completados: number
  ganancias_totales:  number
}

export const getResumenTransportista = async (transportistaId: string): Promise<TransportistaResumen> => {
  const viajeStats = await ViajeModel.getStatsByTransportista(transportistaId)

  return {
    viajes_en_curso:    viajeStats.enCurso,
    viajes_completados: viajeStats.completados,
    ganancias_totales:  viajeStats.gananciasTotal,
  }
}
