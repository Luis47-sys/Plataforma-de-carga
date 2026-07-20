import { create } from 'zustand'
import * as recommendationService from '@/services/recommendationService'
import type { RecommendedCarga, RecommendationParams, RecommendationResponseMeta } from '@/types'

interface RecommendationState {
  cargas:    RecommendedCarga[]
  meta:      RecommendationResponseMeta | null
  radiusKm:  number
  isLoading: boolean
  error:     string | null
}

interface RecommendationActions {
  fetchRecommendations: (params: RecommendationParams) => Promise<void>
  setRadiusKm:          (radius: number)               => void
  clearRecommendations: ()                             => void
  clearError:           ()                             => void
}

export const useRecommendationStore = create<RecommendationState & RecommendationActions>((set, get) => ({
  cargas:    [],
  meta:      null,
  radiusKm:  100,
  isLoading: false,
  error:     null,

  fetchRecommendations: async (params) => {
    set({ isLoading: true, error: null })
    try {
      const activeRadius = params.radius_km ?? get().radiusKm
      const queryParams = { ...params, radius_km: activeRadius }
      
      const { cargas, meta } = await recommendationService.getRecommendations(queryParams)
      set({ 
        cargas, 
        meta, 
        radiusKm: meta.radius_km,
        isLoading: false 
      })
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al obtener recomendaciones',
        isLoading: false,
      })
    }
  },

  setRadiusKm: (radius) => set({ radiusKm: radius }),

  clearRecommendations: () => set({ cargas: [], meta: null, error: null }),
  clearError:           () => set({ error: null }),
}))
