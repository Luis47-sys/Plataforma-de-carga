import { create } from 'zustand'
import * as rutaService from '@/services/rutaRetornoService'
import type { RutaRetorno, CreateRutaPayload, UpdateRutaPayload, RutaEstado } from '@/types'
import type { ListRutasParams } from '@/services/rutaRetornoService'

interface Meta { page: number; limit: number; total: number; totalPages: number }
const DEFAULT_META: Meta = { page: 1, limit: 10, total: 0, totalPages: 0 }

interface RutaState {
  rutas:      RutaRetorno[]
  selected:   RutaRetorno | null
  meta:       Meta
  isLoading:  boolean
  isSaving:   boolean
  isDeleting: boolean
  error:      string | null
  activeFilter: RutaEstado | undefined
}

interface RutaActions {
  fetchRutas:    (params?: ListRutasParams)                        => Promise<void>
  fetchRuta:     (id: string)                                      => Promise<void>
  createRuta:    (payload: CreateRutaPayload)                      => Promise<RutaRetorno>
  updateRuta:    (id: string, payload: UpdateRutaPayload)          => Promise<RutaRetorno>
  deleteRuta:    (id: string)                                      => Promise<void>
  setFilter:     (estado: RutaEstado | undefined)                  => void
  clearSelected: ()                                                => void
  clearError:    ()                                                => void
}

export const useRutaStore = create<RutaState & RutaActions>((set, get) => ({
  rutas:       [],
  selected:    null,
  meta:        DEFAULT_META,
  isLoading:   false,
  isSaving:    false,
  isDeleting:  false,
  error:       null,
  activeFilter: undefined,

  fetchRutas: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const { rutas, meta } = await rutaService.getRutas({
        ...params,
        estado: params.estado ?? get().activeFilter,
      })
      set({ rutas, meta, isLoading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al cargar rutas', isLoading: false })
    }
  },

  fetchRuta: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const r = await rutaService.getRuta(id)
      set({ selected: r, isLoading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al obtener ruta', isLoading: false })
    }
  },

  createRuta: async (payload) => {
    set({ isSaving: true, error: null })
    try {
      const r = await rutaService.createRuta(payload)
      set((s) => ({
        rutas: [r, ...s.rutas],
        meta:  { ...s.meta, total: s.meta.total + 1 },
        isSaving: false,
      }))
      return r
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al crear ruta', isSaving: false })
      throw e
    }
  },

  updateRuta: async (id, payload) => {
    set({ isSaving: true, error: null })
    try {
      const r = await rutaService.updateRuta(id, payload)
      set((s) => ({
        rutas:    s.rutas.map(x => x.id === id ? r : x),
        selected: s.selected?.id === id ? r : s.selected,
        isSaving: false,
      }))
      return r
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al actualizar ruta', isSaving: false })
      throw e
    }
  },

  deleteRuta: async (id) => {
    set({ isDeleting: true, error: null })
    try {
      const cancelada = await rutaService.deleteRuta(id)
      set((s) => ({
        rutas:     s.rutas.map(x => x.id === id ? cancelada : x),
        isDeleting: false,
      }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al cancelar ruta', isDeleting: false })
      throw e
    }
  },

  setFilter:     (estado) => set({ activeFilter: estado }),
  clearSelected: ()       => set({ selected: null }),
  clearError:    ()       => set({ error: null }),
}))
