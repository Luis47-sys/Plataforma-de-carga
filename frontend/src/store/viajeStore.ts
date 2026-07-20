import { create } from 'zustand'
import * as viajeService from '@/services/viajeService'
import type { ViajeConDetalles, ViajeEstado } from '@/types'

interface ViajeState {
  viajesActivos:   ViajeConDetalles[]
  historialViajes: ViajeConDetalles[]
  selectedViaje:   ViajeConDetalles | null
  isLoading:       boolean
  isUpdating:      boolean
  error:           string | null
}

interface ViajeActions {
  fetchMisViajesActivos: () => Promise<void>
  fetchHistorialViajes:  () => Promise<void>
  fetchViajeById:        (id: string) => Promise<void>
  updateEstado:          (id: string, estado: ViajeEstado) => Promise<void>
  clearSelectedViaje:    () => void
  clearError:            () => void
}

export const useViajeStore = create<ViajeState & ViajeActions>((set, get) => ({
  viajesActivos:   [],
  historialViajes: [],
  selectedViaje:   null,
  isLoading:       false,
  isUpdating:      false,
  error:           null,

  fetchMisViajesActivos: async () => {
    set({ isLoading: true, error: null })
    try {
      const data = await viajeService.getMisViajes(false)
      set({ viajesActivos: data, isLoading: false })
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al cargar viajes activos',
        isLoading: false,
      })
    }
  },

  fetchHistorialViajes: async () => {
    set({ isLoading: true, error: null })
    try {
      const data = await viajeService.getMisViajes(true)
      set({ historialViajes: data, isLoading: false })
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al cargar el historial de viajes',
        isLoading: false,
      })
    }
  },

  fetchViajeById: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const data = await viajeService.getViajeById(id)
      set({ selectedViaje: data, isLoading: false })
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al cargar detalle del viaje',
        isLoading: false,
      })
    }
  },

  updateEstado: async (id: string, estado: ViajeEstado) => {
    set({ isUpdating: true, error: null })
    try {
      const updated = await viajeService.updateEstado(id, estado)
      set({ selectedViaje: updated, isUpdating: false })
      // Refrescar ambas listas si estaban cargadas
      void get().fetchMisViajesActivos()
      void get().fetchHistorialViajes()
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al actualizar el estado del viaje',
        isUpdating: false,
      })
      throw e
    }
  },

  clearSelectedViaje: () => set({ selectedViaje: null }),
  clearError:         () => set({ error: null }),
}))
