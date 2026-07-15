import { create } from 'zustand'
import * as marketplaceService from '@/services/marketplaceService'
import type { MarketplaceCarga, MarketplaceFilters } from '@/types'

interface Meta { page: number; limit: number; total: number; totalPages: number }
const DEFAULT_META: Meta = { page: 1, limit: 10, total: 0, totalPages: 0 }

const DEFAULT_FILTERS: MarketplaceFilters = {
  origen:         '',
  destino:        '',
  fecha_carga:    '',
  peso_max:       undefined,
  tipo_mercancia: '',
  precio_min:     undefined,
  page:           1,
  limit:          10,
}

interface MarketplaceState {
  cargas:    MarketplaceCarga[]
  meta:      Meta
  selected:  MarketplaceCarga | null
  isLoading: boolean
  error:     string | null
  filters:   MarketplaceFilters
}

interface MarketplaceActions {
  fetchCargas:    (filtersOverride?: Partial<MarketplaceFilters>) => Promise<void>
  setFilters:     (filters: Partial<MarketplaceFilters>)          => void
  resetFilters:   ()                                              => void
  setSelected:    (carga: MarketplaceCarga | null)                => void
  clearSelected:  ()                                              => void
  clearError:     ()                                              => void
}

export const useMarketplaceStore = create<MarketplaceState & MarketplaceActions>((set, get) => ({
  cargas:    [],
  meta:      DEFAULT_META,
  selected:  null,
  isLoading: false,
  error:     null,
  filters:   DEFAULT_FILTERS,

  fetchCargas: async (filtersOverride = {}) => {
    set({ isLoading: true, error: null })
    try {
      const currentFilters = get().filters
      const queryFilters = { ...currentFilters, ...filtersOverride }
      
      const { cargas, meta } = await marketplaceService.getMarketplaceCargas(queryFilters)
      set({ 
        cargas, 
        meta, 
        filters: queryFilters, 
        isLoading: false 
      })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al cargar el marketplace', isLoading: false })
    }
  },

  setFilters: (newFilters) => {
    set((s) => ({
      filters: { ...s.filters, ...newFilters, page: newFilters.page ?? 1 } // Al filtrar usualmente volvemos a pág 1
    }))
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS })
  },

  setSelected:   (carga) => set({ selected: carga }),
  clearSelected: ()      => set({ selected: null }),
  clearError:    ()      => set({ error: null }),
}))
