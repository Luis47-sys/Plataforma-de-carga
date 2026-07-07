/**
 * CargaYa — Store de Cargas (Zustand)
 *
 * Maneja el estado global del módulo de cargas:
 * - Lista paginada con meta de paginación
 * - Carga seleccionada para edición
 * - Estados de carga y errores
 *
 * NO persiste en localStorage (datos de servidor, siempre frescos).
 */

import { create } from 'zustand'
import * as cargaService from '@/services/cargaService'
import type { Carga, CreateCargaPayload, UpdateCargaPayload, CargaEstado } from '@/types'
import type { ListCargasParams } from '@/services/cargaService'

// ─── Estado ───────────────────────────────────────────────────
interface CargaMeta {
  page:       number
  limit:      number
  total:      number
  totalPages: number
}

interface CargaState {
  cargas:          Carga[]
  selectedCarga:   Carga | null
  meta:            CargaMeta
  isLoading:       boolean
  isSaving:        boolean
  isDeleting:      boolean
  error:           string | null
  activeFilter:    CargaEstado | undefined
}

// ─── Acciones ─────────────────────────────────────────────────
interface CargaActions {
  fetchCargas:    (params?: ListCargasParams) => Promise<void>
  fetchCarga:     (id: string)               => Promise<void>
  createCarga:    (payload: CreateCargaPayload) => Promise<Carga>
  updateCarga:    (id: string, payload: UpdateCargaPayload) => Promise<Carga>
  deleteCarga:    (id: string)               => Promise<void>
  setFilter:      (estado: CargaEstado | undefined) => void
  clearSelected:  ()                         => void
  clearError:     ()                         => void
}

const DEFAULT_META: CargaMeta = { page: 1, limit: 10, total: 0, totalPages: 0 }

// ─── Store ────────────────────────────────────────────────────
export const useCargaStore = create<CargaState & CargaActions>((set, get) => ({
  // Estado inicial
  cargas:        [],
  selectedCarga: null,
  meta:          DEFAULT_META,
  isLoading:     false,
  isSaving:      false,
  isDeleting:    false,
  error:         null,
  activeFilter:  undefined,

  // ── Fetch list ───────────────────────────────────────────────
  fetchCargas: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const estado = params.estado ?? get().activeFilter
      const { cargas, meta } = await cargaService.getCargas({ ...params, estado })
      set({ cargas, meta, isLoading: false })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al cargar las cargas'
      set({ error: msg, isLoading: false })
    }
  },

  // ── Fetch single ─────────────────────────────────────────────
  fetchCarga: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const carga = await cargaService.getCarga(id)
      set({ selectedCarga: carga, isLoading: false })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al obtener la carga'
      set({ error: msg, isLoading: false })
    }
  },

  // ── Create ───────────────────────────────────────────────────
  createCarga: async (payload) => {
    set({ isSaving: true, error: null })
    try {
      const nueva = await cargaService.createCarga(payload)
      // Agrega al inicio de la lista local
      set((s) => ({
        cargas: [nueva, ...s.cargas],
        meta:   { ...s.meta, total: s.meta.total + 1 },
        isSaving: false,
      }))
      return nueva
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al crear la carga'
      set({ error: msg, isSaving: false })
      throw err
    }
  },

  // ── Update ───────────────────────────────────────────────────
  updateCarga: async (id, payload) => {
    set({ isSaving: true, error: null })
    try {
      const actualizada = await cargaService.updateCarga(id, payload)
      set((s) => ({
        cargas: s.cargas.map((c) => (c.id === id ? actualizada : c)),
        selectedCarga: s.selectedCarga?.id === id ? actualizada : s.selectedCarga,
        isSaving: false,
      }))
      return actualizada
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al actualizar la carga'
      set({ error: msg, isSaving: false })
      throw err
    }
  },

  // ── Delete (soft) ─────────────────────────────────────────────
  deleteCarga: async (id) => {
    set({ isDeleting: true, error: null })
    try {
      const cancelada = await cargaService.deleteCarga(id)
      // Actualiza el estado en la lista local en lugar de eliminar
      set((s) => ({
        cargas:     s.cargas.map((c) => (c.id === id ? cancelada : c)),
        isDeleting: false,
      }))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al cancelar la carga'
      set({ error: msg, isDeleting: false })
      throw err
    }
  },

  setFilter:     (estado) => set({ activeFilter: estado }),
  clearSelected: ()       => set({ selectedCarga: null }),
  clearError:    ()       => set({ error: null }),
}))
