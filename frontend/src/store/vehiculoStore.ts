import { create } from 'zustand'
import * as vehiculoService from '@/services/vehiculoService'
import type { Vehiculo, CreateVehiculoPayload, UpdateVehiculoPayload } from '@/types'

interface VehiculoState {
  vehiculos:  Vehiculo[]
  selected:   Vehiculo | null
  isLoading:  boolean
  isSaving:   boolean
  isDeleting: boolean
  error:      string | null
}

interface VehiculoActions {
  fetchVehiculos:  ()                                             => Promise<void>
  fetchVehiculo:   (id: string)                                   => Promise<void>
  createVehiculo:  (payload: CreateVehiculoPayload)               => Promise<Vehiculo>
  updateVehiculo:  (id: string, payload: UpdateVehiculoPayload)   => Promise<Vehiculo>
  deleteVehiculo:  (id: string)                                   => Promise<void>
  clearSelected:   ()                                             => void
  clearError:      ()                                             => void
}

export const useVehiculoStore = create<VehiculoState & VehiculoActions>((set) => ({
  vehiculos:  [],
  selected:   null,
  isLoading:  false,
  isSaving:   false,
  isDeleting: false,
  error:      null,

  fetchVehiculos: async () => {
    set({ isLoading: true, error: null })
    try {
      const v = await vehiculoService.getVehiculos()
      set({ vehiculos: v, isLoading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al cargar vehículos', isLoading: false })
    }
  },

  fetchVehiculo: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const v = await vehiculoService.getVehiculo(id)
      set({ selected: v, isLoading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al obtener vehículo', isLoading: false })
    }
  },

  createVehiculo: async (payload) => {
    set({ isSaving: true, error: null })
    try {
      const v = await vehiculoService.createVehiculo(payload)
      // Si es principal, actualizar el anterior en lista local
      set((s) => ({
        vehiculos: payload.is_principal
          ? [v, ...s.vehiculos.map(x => ({ ...x, is_principal: false }))]
          : [v, ...s.vehiculos],
        isSaving: false,
      }))
      return v
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al registrar vehículo', isSaving: false })
      throw e
    }
  },

  updateVehiculo: async (id, payload) => {
    set({ isSaving: true, error: null })
    try {
      const v = await vehiculoService.updateVehiculo(id, payload)
      set((s) => ({
        vehiculos: payload.is_principal
          ? s.vehiculos.map(x => x.id === id ? v : { ...x, is_principal: false })
          : s.vehiculos.map(x => x.id === id ? v : x),
        selected: s.selected?.id === id ? v : s.selected,
        isSaving: false,
      }))
      return v
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al actualizar vehículo', isSaving: false })
      throw e
    }
  },

  deleteVehiculo: async (id) => {
    set({ isDeleting: true, error: null })
    try {
      await vehiculoService.deleteVehiculo(id)
      set((s) => ({ vehiculos: s.vehiculos.filter(v => v.id !== id), isDeleting: false }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al eliminar vehículo', isDeleting: false })
      throw e
    }
  },

  clearSelected: () => set({ selected: null }),
  clearError:    () => set({ error: null }),
}))

// Selector de conveniencia
export const selectPrincipal = (s: VehiculoState) =>
  s.vehiculos.find(v => v.is_principal) ?? s.vehiculos[0] ?? null
