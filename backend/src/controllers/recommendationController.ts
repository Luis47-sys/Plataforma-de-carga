/**
 * CargaYa — Controlador del Motor de Recomendaciones
 *
 * GET /api/v1/recommendations
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import { defaultRecommendationEngine } from '../services/recommendationEngine'

export const getRecommendations = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const params = {
    origen:         req.query['origen']         as string | undefined,
    destino:        (req.query['destino']        as string | undefined) ?? '',
    radius_km:      req.query['radius_km']      ? parseFloat(req.query['radius_km'] as string)      : 100,
    tipo_mercancia: req.query['tipo_mercancia'] as string | undefined,
    peso_max:       req.query['peso_max']       ? parseFloat(req.query['peso_max'] as string)       : undefined,
    precio_min:     req.query['precio_min']     ? parseFloat(req.query['precio_min'] as string)     : undefined,
    page:           req.query['page']           ? parseInt(req.query['page'] as string, 10)           : 1,
    limit:          req.query['limit']          ? parseInt(req.query['limit'] as string, 10)          : 10,
  }

  const result = await defaultRecommendationEngine.getRecommendations(params)

  res.status(200).json({
    success: true,
    data: result.data,
    meta: {
      match_type:     result.matchType,
      target_destino: result.targetDestino,
      radius_km:      result.radiusKm,
      message:        result.message,
      engine:         defaultRecommendationEngine.getStrategyName(),
      page:           result.page,
      limit:          result.limit,
      total:          result.total,
      totalPages:     result.totalPages,
    },
  })
}
