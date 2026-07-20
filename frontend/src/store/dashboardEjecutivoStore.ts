import { create } from 'zustand'
import * as dashboardService from '@/services/dashboardEjecutivoService'
import type { DashboardEjecutivoData, PeriodoFiltro } from '@/types'

interface DashboardEjecutivoState {
  periodo:   PeriodoFiltro
  data:      DashboardEjecutivoData | null
  isLoading: boolean
  error:     string | null
}

interface DashboardEjecutivoActions {
  setPeriodo:         (periodo: PeriodoFiltro) => void
  fetchDashboardData: () => Promise<void>
  clearError:         () => void
}

export const useDashboardEjecutivoStore = create<DashboardEjecutivoState & DashboardEjecutivoActions>(
  (set, get) => ({
    periodo:   'todos',
    data:      null,
    isLoading: false,
    error:     null,

    setPeriodo: (periodo: PeriodoFiltro) => {
      set({ periodo })
      void get().fetchDashboardData()
    },

    fetchDashboardData: async () => {
      const periodo = get().periodo
      set({ isLoading: true, error: null })
      try {
        const data = await dashboardService.getDashboardEjecutivo(periodo)
        set({ data, isLoading: false })
      } catch (e) {
        set({
          error: e instanceof Error ? e.message : 'Error al cargar los datos ejecutivos',
          isLoading: false,
        })
      }
    },

    clearError: () => set({ error: null }),
  })
)
