/**
 * CargaYa — Servicio de Marketplace (Frontend)
 *
 * Encapsula todas las llamadas HTTP al endpoint /marketplace.
 */

import apiClient from './api'
import type { MarketplaceCarga, MarketplaceFilters } from '@/types'

interface ApiListResponse {
  success: boolean
  data: MarketplaceCarga[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export const getMarketplaceCargas = async (params: MarketplaceFilters = {}) => {
  const { data } = await apiClient.get<ApiListResponse>('/marketplace', { params })
  return { cargas: data.data, meta: data.meta }
}
