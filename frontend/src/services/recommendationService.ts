/**
 * CargaYa — Servicio de Recomendaciones Inteligentes (Frontend)
 *
 * Encapsula las llamadas HTTP al endpoint /recommendations.
 */

import apiClient from './api'
import type {
  RecommendedCarga,
  RecommendationParams,
  RecommendationResponseMeta,
} from '@/types'

interface ApiRecommendationResponse {
  success: boolean
  data: RecommendedCarga[]
  meta: RecommendationResponseMeta
}

export const getRecommendations = async (params: RecommendationParams) => {
  const { data } = await apiClient.get<ApiRecommendationResponse>('/recommendations', { params })
  return { cargas: data.data, meta: data.meta }
}
