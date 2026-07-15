import { create } from 'zustand'
import * as postulacionService from '@/services/postulacionService'
import type { PostulacionConCarga, PostulacionConTransportista } from '@/types'

interface PostulacionState {
  misPostulaciones:       PostulacionConCarga[]
  postulacionesPorCarga:  Record<string, PostulacionConTransportista[]>
  isLoading:              boolean
  error:                  string | null
}

interface PostulacionActions {
  fetchMisPostulaciones:       ()                                            => Promise<void>
  fetchPostulacionesPorCarga:  (cargaId: string)                             => Promise<void>
  postularACarga:              (cargaId: string)                             => Promise<void>
  cancelarPostulacionACarga:   (cargaId: string)                             => Promise<void>
  aceptarPostulacion:          (postulacionId: string, cargaId: string)      => Promise<void>
  clearError:                  ()                                            => void
}

export const usePostulacionStore = create<PostulacionState & PostulacionActions>((set, get) => ({
  misPostulaciones:       [],
  postulacionesPorCarga:  {},
  isLoading:              false,
  error:                  null,

  fetchMisPostulaciones: async () => {
    set({ isLoading: true, error: null })
    try {
      const data = await postulacionService.getMisPostulaciones()
      set({ misPostulaciones: data, isLoading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al obtener postulaciones', isLoading: false })
    }
  },

  fetchPostulacionesPorCarga: async (cargaId) => {
    set({ isLoading: true, error: null })
    try {
      const data = await postulacionService.getPostulacionesPorCarga(cargaId)
      set((s) => ({
        postulacionesPorCarga: { ...s.postulacionesPorCarga, [cargaId]: data },
        isLoading: false
      }))
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al obtener postulaciones de la carga', isLoading: false })
    }
  },

  postularACarga: async (cargaId) => {
    set({ isLoading: true, error: null })
    try {
      await postulacionService.postular(cargaId)
      // Recargar postulaciones
      await get().fetchMisPostulaciones()
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al postular a la carga', isLoading: false })
      throw e
    }
  },

  cancelarPostulacionACarga: async (cargaId) => {
    set({ isLoading: true, error: null })
    try {
      await postulacionService.cancelarPostulacion(cargaId)
      // Recargar postulaciones
      await get().fetchMisPostulaciones()
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al cancelar la postulación', isLoading: false })
      throw e
    }
  },

  aceptarPostulacion: async (postulacionId, cargaId) => {
    set({ isLoading: true, error: null })
    try {
      await postulacionService.aceptarPostulacion(postulacionId)
      // Recargar postulaciones de la carga para reflejar el estado aceptado/rechazado
      await get().fetchPostulacionesPorCarga(cargaId)
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Error al aceptar la postulación', isLoading: false })
      throw e
    }
  },

  clearError: () => set({ error: null })
}))
